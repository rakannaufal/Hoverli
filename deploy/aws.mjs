// Render the regional or global CloudFormation template locally. Never deploy on invocation.
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const ref = (Ref) => ({ Ref })
const attr = (resource, name) => ({ 'Fn::GetAtt': [resource, name] })
const resource = (Type, Properties) => ({ Type, Properties })
const text = { Type: 'String' }
const host = { ...text, AllowedPattern: '[a-z0-9][a-z0-9.-]{2,250}[a-z0-9]' }
const gate = { ...text, NoEcho: true, AllowedPattern: '[a-zA-Z0-9_-]{43,100}' }
const tls = { ...text, AllowedPattern: 'arn:aws:acm:[a-z0-9-]+:[0-9]{12}:certificate/[a-z0-9-]+' }
const shared = { OriginToken: gate }
const version = '2010-09-09'
const config = (Parameters, Resources, Outputs) => ({
  AWSTemplateFormatVersion: version,
  Parameters,
  Resources,
  Outputs,
})
const output = (Value) => ({ Value })
const alarm = (MetricName, Statistic, Threshold, ComparisonOperator) =>
  resource('AWS::CloudWatch::Alarm', {
    Namespace: 'AWS/ApplicationELB',
    MetricName,
    Statistic,
    Period: 60,
    EvaluationPeriods: 3,
    Threshold,
    ComparisonOperator,
    TreatMissingData: MetricName === 'HealthyHostCount' ? 'breaching' : 'notBreaching',
    AlarmActions: [ref('Alerts')],
    OKActions: [ref('Alerts')],
    Dimensions: [
      { Name: 'LoadBalancer', Value: attr('Balancer', 'LoadBalancerFullName') },
      ...(MetricName === 'HealthyHostCount'
        ? [{ Name: 'TargetGroup', Value: attr('Hosts', 'TargetGroupFullName') }]
        : []),
    ],
  })
const regional = config(
  {
    ...shared,
    Vpc: { Type: 'AWS::EC2::VPC::Id' },
    PublicSubnets: { Type: 'List<AWS::EC2::Subnet::Id>' },
    PrivateSubnets: { Type: 'List<AWS::EC2::Subnet::Id>' },
    CloudFrontPrefixList: { ...text, AllowedPattern: 'pl-[0-9a-f]+' },
    OriginCertificate: tls,
    Image: { Type: 'AWS::EC2::Image::Id' },
    InstanceProfile: text,
    InstanceType: { ...text, Default: 't3.medium' },
    AlertEmail: text,
  },
  {
    RuntimeConfig: {
      ...resource('AWS::SecretsManager::Secret', {
        Description: 'Private Hoverli server environment. Populate before enabling the fleet.',
      }),
      DeletionPolicy: 'Retain',
      UpdateReplacePolicy: 'Retain',
    },
    Archive: {
      ...resource('AWS::S3::Bucket', {
        BucketEncryption: {
          ServerSideEncryptionConfiguration: [
            { ServerSideEncryptionByDefault: { SSEAlgorithm: 'AES256' } },
          ],
        },
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true,
        },
        VersioningConfiguration: { Status: 'Enabled' },
        OwnershipControls: { Rules: [{ ObjectOwnership: 'BucketOwnerEnforced' }] },
      }),
      DeletionPolicy: 'Retain',
      UpdateReplacePolicy: 'Retain',
    },
    ArchivePolicy: resource('AWS::S3::BucketPolicy', {
      Bucket: ref('Archive'),
      PolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Deny',
            Principal: '*',
            Action: 's3:*',
            Resource: [attr('Archive', 'Arn'), { 'Fn::Join': ['', [attr('Archive', 'Arn'), '/*']] }],
            Condition: { Bool: { 'aws:SecureTransport': 'false' } },
          },
        ],
      },
    }),
    Alerts: resource('AWS::SNS::Topic', {
      Subscription: [{ Protocol: 'email', Endpoint: ref('AlertEmail') }],
    }),
    LowAvailability: alarm('HealthyHostCount', 'Minimum', 2, 'LessThanThreshold'),
    TargetErrors: alarm('HTTPCode_Target_5XX_Count', 'Sum', 5, 'GreaterThanOrEqualToThreshold'),
    EdgeIngress: resource('AWS::EC2::SecurityGroup', {
      GroupDescription: 'CloudFront origin-facing only',
      VpcId: ref('Vpc'),
      SecurityGroupIngress: [
        {
          IpProtocol: 'tcp',
          FromPort: 443,
          ToPort: 443,
          SourcePrefixListId: ref('CloudFrontPrefixList'),
        },
      ],
    }),
    AppIngress: resource('AWS::EC2::SecurityGroup', {
      GroupDescription: 'Load balancer only',
      VpcId: ref('Vpc'),
      SecurityGroupIngress: [
        { IpProtocol: 'tcp', FromPort: 8081, ToPort: 8081, SourceSecurityGroupId: ref('EdgeIngress') },
      ],
    }),
    Balancer: resource('AWS::ElasticLoadBalancingV2::LoadBalancer', {
      Type: 'application',
      Scheme: 'internet-facing',
      SecurityGroups: [ref('EdgeIngress')],
      Subnets: ref('PublicSubnets'),
      LoadBalancerAttributes: [
        { Key: 'routing.http.drop_invalid_header_fields.enabled', Value: 'true' },
        { Key: 'idle_timeout.timeout_seconds', Value: '115' },
      ],
    }),
    Hosts: resource('AWS::ElasticLoadBalancingV2::TargetGroup', {
      VpcId: ref('Vpc'),
      Protocol: 'HTTP',
      Port: 8081,
      HealthCheckPath: '/internal-ready',
      HealthCheckProtocol: 'HTTP',
      TargetType: 'instance',
      HealthyThresholdCount: 2,
    }),
    Listener: resource('AWS::ElasticLoadBalancingV2::Listener', {
      LoadBalancerArn: ref('Balancer'),
      Protocol: 'HTTPS',
      Port: 443,
      SslPolicy: 'ELBSecurityPolicy-TLS13-1-2-2021-06',
      Certificates: [{ CertificateArn: ref('OriginCertificate') }],
      DefaultActions: [{ Type: 'fixed-response', FixedResponseConfig: { StatusCode: '403' } }],
    }),
    Forward: resource('AWS::ElasticLoadBalancingV2::ListenerRule', {
      ListenerArn: ref('Listener'),
      Priority: 1,
      Conditions: [
        {
          Field: 'http-header',
          HttpHeaderConfig: { HttpHeaderName: 'X-Hoverli-Origin', Values: [ref('OriginToken')] },
        },
      ],
      Actions: [{ Type: 'forward', TargetGroupArn: ref('Hosts') }],
    }),
    Launch: resource('AWS::EC2::LaunchTemplate', {
      LaunchTemplateData: {
        ImageId: ref('Image'),
        InstanceType: ref('InstanceType'),
        MetadataOptions: { HttpEndpoint: 'enabled', HttpTokens: 'required', HttpPutResponseHopLimit: 1 },
        IamInstanceProfile: { Name: ref('InstanceProfile') },
        NetworkInterfaces: [
          { DeviceIndex: 0, AssociatePublicIpAddress: false, Groups: [ref('AppIngress')] },
        ],
      },
    }),
    Fleet: {
      ...resource('AWS::AutoScaling::AutoScalingGroup', {
        VPCZoneIdentifier: ref('PrivateSubnets'),
        MinSize: '2',
        MaxSize: '4',
        HealthCheckType: 'ELB',
        HealthCheckGracePeriod: 600,
        LaunchTemplate: {
          LaunchTemplateId: ref('Launch'),
          Version: attr('Launch', 'LatestVersionNumber'),
        },
        TargetGroupARNs: [ref('Hosts')],
      }),
      DependsOn: ['Forward'],
      UpdatePolicy: {
        AutoScalingRollingUpdate: { MinInstancesInService: 2, MaxBatchSize: 1, PauseTime: 'PT5M' },
      },
    },
    Scaling: resource('AWS::AutoScaling::ScalingPolicy', {
      AutoScalingGroupName: ref('Fleet'),
      PolicyType: 'TargetTrackingScaling',
      TargetTrackingConfiguration: {
        PredefinedMetricSpecification: { PredefinedMetricType: 'ASGAverageCPUUtilization' },
        TargetValue: 60,
      },
    }),
  },
  {
    OriginDNS: output(attr('Balancer', 'DNSName')),
    PrivateArchive: output(ref('Archive')),
    RuntimeSecret: output(ref('RuntimeConfig')),
  },
)

const visibility = (MetricName) => ({
  MetricName,
  CloudWatchMetricsEnabled: true,
  SampledRequestsEnabled: false,
})
const edgeResources = {
  Firewall: resource('AWS::WAFv2::WebACL', {
    Scope: 'CLOUDFRONT',
    DefaultAction: { Allow: {} },
    VisibilityConfig: visibility('HoverliEdge'),
    Rules: [
      {
        Name: 'IpReputation',
        Priority: 0,
        OverrideAction: { None: {} },
        Statement: {
          ManagedRuleGroupStatement: {
            VendorName: 'AWS',
            Name: 'AWSManagedRulesAmazonIpReputationList',
          },
        },
        VisibilityConfig: visibility('Reputation'),
      },
      {
        Name: 'AccountRate',
        Priority: 1,
        Action: { Block: {} },
        Statement: {
          RateBasedStatement: {
            AggregateKeyType: 'IP',
            Limit: 300,
            ScopeDownStatement: {
              ByteMatchStatement: {
                FieldToMatch: { UriPath: {} },
                PositionalConstraint: 'STARTS_WITH',
                SearchString: '/api/auth/',
                TextTransformations: [{ Type: 'LOWERCASE', Priority: 0 }],
              },
            },
          },
        },
        VisibilityConfig: visibility('AccountRate'),
      },
    ],
  }),
  NoCache: resource('AWS::CloudFront::CachePolicy', {
    CachePolicyConfig: {
      Name: { 'Fn::Sub': '${AWS::StackName}-dynamic' },
      MinTTL: 0,
      DefaultTTL: 0,
      MaxTTL: 0,
      ParametersInCacheKeyAndForwardedToOrigin: {
        CookiesConfig: { CookieBehavior: 'none' },
        HeadersConfig: { HeaderBehavior: 'none' },
        QueryStringsConfig: { QueryStringBehavior: 'none' },
        EnableAcceptEncodingGzip: false,
      },
    },
  }),
  PublicAssets: resource('AWS::CloudFront::CachePolicy', {
    CachePolicyConfig: {
      Name: { 'Fn::Sub': '${AWS::StackName}-assets' },
      MinTTL: 0,
      DefaultTTL: 0,
      MaxTTL: 31536000,
      ParametersInCacheKeyAndForwardedToOrigin: {
        CookiesConfig: { CookieBehavior: 'none' },
        HeadersConfig: { HeaderBehavior: 'none' },
        QueryStringsConfig: { QueryStringBehavior: 'none' },
        EnableAcceptEncodingGzip: true,
        EnableAcceptEncodingBrotli: true,
      },
    },
  }),
  ForwardApp: resource('AWS::CloudFront::OriginRequestPolicy', {
    OriginRequestPolicyConfig: {
      Name: { 'Fn::Sub': '${AWS::StackName}-application' },
      CookiesConfig: { CookieBehavior: 'all' },
      QueryStringsConfig: { QueryStringBehavior: 'all' },
      HeadersConfig: {
        HeaderBehavior: 'whitelist',
        Headers: [
          'CloudFront-Viewer-Address',
          'Origin',
          'Content-Type',
          'Sec-Fetch-Site',
          'X-Guide',
          'X-Guide-Owner',
          'Client-Id',
          'Request-Id',
          'Request-Timestamp',
          'Signature',
          'X-Callback-Token',
        ],
      },
    },
  }),
  ForwardPublic: resource('AWS::CloudFront::OriginRequestPolicy', {
    OriginRequestPolicyConfig: {
      Name: { 'Fn::Sub': '${AWS::StackName}-public' },
      CookiesConfig: { CookieBehavior: 'none' },
      QueryStringsConfig: { QueryStringBehavior: 'none' },
      HeadersConfig: { HeaderBehavior: 'whitelist', Headers: ['CloudFront-Viewer-Address'] },
    },
  }),
}
function behavior(dynamic) {
  return {
    TargetOriginId: 'alb',
    ViewerProtocolPolicy: 'https-only',
    Compress: true,
    AllowedMethods: dynamic
      ? ['GET', 'HEAD', 'OPTIONS', 'PUT', 'POST', 'PATCH', 'DELETE']
      : ['GET', 'HEAD'],
    CachedMethods: ['GET', 'HEAD'],
    CachePolicyId: ref(dynamic ? 'NoCache' : 'PublicAssets'),
    OriginRequestPolicyId: ref(dynamic ? 'ForwardApp' : 'ForwardPublic'),
  }
}
for (const kind of ['Site', 'Demo']) {
  const site = kind === 'Site'
  edgeResources[kind] = resource('AWS::CloudFront::Distribution', {
    DistributionConfig: {
      Enabled: true,
      IPV6Enabled: true,
      HttpVersion: 'http2and3',
      WebACLId: attr('Firewall', 'Arn'),
      Aliases: [ref(kind + 'Host')],
      ViewerCertificate: {
        AcmCertificateArn: ref('ViewerCertificate'),
        SslSupportMethod: 'sni-only',
        MinimumProtocolVersion: 'TLSv1.2_2021',
      },
      Origins: [
        {
          Id: 'alb',
          DomainName: ref('OriginHost'),
          OriginCustomHeaders: [
            { HeaderName: 'X-Hoverli-Origin', HeaderValue: ref('OriginToken') },
            { HeaderName: 'X-Hoverli-Route', HeaderValue: kind },
          ],
          CustomOriginConfig: {
            OriginProtocolPolicy: 'https-only',
            OriginSSLProtocols: ['TLSv1.2'],
            OriginReadTimeout: 110,
          },
        },
      ],
      DefaultCacheBehavior: behavior(site),
      ...(site
        ? {
            CacheBehaviors: ['/_astro/*', '/guide/*', '/library/*'].map((PathPattern) => ({
              ...behavior(false),
              PathPattern,
            })),
          }
        : {}),
      CustomErrorResponses: [400, 403, 404, 405, 414, 500, 501, 502, 503, 504].map((ErrorCode) => ({
        ErrorCode,
        ErrorCachingMinTTL: 0,
      })),
    },
  })
}
const edge = config(
  { ...shared, OriginHost: host, SiteHost: host, DemoHost: host, ViewerCertificate: tls },
  edgeResources,
  { SiteDNS: output(attr('Site', 'DomainName')), DemoDNS: output(attr('Demo', 'DomainName')) },
)

const dir = 'build/infra'
mkdirSync(dir, { recursive: true })
for (const [name, template] of Object.entries({ regional, edge })) {
  const known = new Set([...Object.keys(template.Resources), ...Object.keys(template.Parameters)])
  JSON.stringify(template, (_, value) => {
    if (value?.Ref) assert.ok(known.has(value.Ref), value.Ref)
    if (value?.['Fn::GetAtt']) assert.ok(known.has(value['Fn::GetAtt'][0]))
    return value
  })
  writeFileSync(dir + '/' + name + '.json', JSON.stringify(template, null, 2) + '\n')
}
assert.equal(
  edgeResources.Site.Properties.DistributionConfig.DefaultCacheBehavior.CachePolicyId.Ref,
  'NoCache',
)
assert.equal(
  edgeResources.Demo.Properties.DistributionConfig.DefaultCacheBehavior.OriginRequestPolicyId.Ref,
  'ForwardPublic',
)
console.log('Rendered local CloudFormation templates in ' + dir)
