// Published scenario IDs are stable even when a pattern already has 26 examples.
// These explicit ranges map the additional V8 scenarios to their owning term.
// Keep this small lookup shared by the search index, gallery, SSR and verifier.
const ranges = [
  'b627-627:b02', // Shared Element Transition
  'c630-630:f34', // Hold to Confirm
  'h631-631:h44', // Priority Navigation
  'g633-633:g365', // Dockable Panels
  'l634-634:l127', // Brushing and Linking
  'l635-635:p398', // Semantic Zoom
  'b637-637:e354', // Ripple Edit
  'b638-638:q46', // Reduced Motion
  'm640-640:q26', // Live Region
  'a641-702:a52', // Sticky Scrollytelling
  'a703-759:a34', // Scroll Path Animation
  'a760-807:o21', // Camera Tracking
  'a808-873:a85', // Linked Scrolling
  'a874-926:e58', // Focal Point Cropping
  'a927-976:a06', // Scroll Snapping
  'd641-699:d02', // Text Reveal
  'd700-752:d04', // Kinetic Typography
  'd753-799:d09', // Text Highlight
  'd800-856:d607', // Text Replacement
  'd857-902:d03', // Variable Font Animation
  'd903-956:d05', // Text on a Path
  'c641-682:c04', // Indeterminate Progress
  'c683-730:c14', // Multi-stage Progress
  'c731-774:c304', // Skeleton Loading
  'c775-810:c45', // Task Queue
  'c811-849:c29', // Inline Progress
  'c850-879:m300', // Resumable Upload
  'h641-691:h01', // Tab Navigation
  'h692-748:h16', // Hierarchical Navigation
  'h749-791:h07', // Pagination
  'h792-839:h20', // Spatial Navigation
  'h840-885:i08', // Context Menu
  'h886-937:h06', // Command Palette
  'o641-692:o312', // Flow Field
  'o693-747:o372', // Optical Distortion
  'o748-790:e38', // Halftone Screen
  'o791-839:o840', // Light Field
  'o841-844:o840', // Light Field
  'o845-891:o613', // Starfield
  'o892-935:n411', // Tessellation
  'p641-684:a52', // Product Walkthrough
  'p685-731:l618', // Dashboard Reveal
  'p732-775:g05', // Editorial Layout
  'p776-816:r04', // Product Showcase
  'p817-860:g619', // Feature Diagram
  'p861-905:k02', // Instant Search
  'e641-696:b39', // Aperture Transition
  'e697-743:b42', // Slice Transition
  'e744-789:b28', // Paper Fold
  'e790-842:b304', // Film Transition
  'e843-856:e857', // Organic Mask
  'e858-894:e857', // Organic Mask
  'e895-938:d58', // Knockout Text
  'n641-656:e44', // Chromatic Aberration
  'n657-674:b340', // Scanline Distortion
  'n675-687:b335', // Signal Interference
  'n688-703:b338', // Block Glitch
  'n704-714:d626', // Phosphor Persistence
  'n715-728:d14', // Text Decode
  'b641-664:b346', // Logo Reveal
  'b665-686:c03', // Progress Counter
  'b687-713:c629', // Loading Transition
  'b714-734:b18', // Curtain Reveal
  'b735-754:c21', // Progressive Image Loading
  'b755-777:c628', // Loading Fallback
  'f641-675:f07', // Long Press
  'f676-709:m02', // Deferred Action
  'f711-737:f710', // Continuous Control
  'f738-767:j346', // Multi-select
  'f768-798:h44', // Adaptive Toolbar
  'g641-675:h632', // List to Detail
  'g676-707:b07', // Container Transform
  'g708-733:i24', // Nested Dialog
  'g734-762:g365', // Dockable Panels
  'g763-788:a73', // Scroll Restoration
  'l641-668:l138', // Dynamic Axis
  'l669-699:l127', // Linked Selection
  'l700-705:l706', // Map Zoom
  'l707-724:l706', // Map Zoom
  'l725-754:l50', // Distribution Plot
  'l755-778:l472', // Uncertainty Visualization
  't641-665:t24', // Timeline Scrubbing
  't666-693:a31', // Focal Zoom
  't694-718:e354', // Video Editing
  't719-748:e11', // Image Gallery
  't749-763:e96', // Waveform Display
  't765-768:e96', // Waveform Display
  'm641-663:q46', // Reduced Motion
  'm664-689:q08', // Drag Alternative
  'm690-711:c46', // Playback Control
  'm712-734:h639', // Bidirectional Layout
  'm735-757:c44', // Live Status
]

const owners = new Map()
for (const range of ranges) {
  const [start, end, pattern] = range.split(/[-:]/)
  for (let n = Number(start.slice(1)); n <= Number(end); n++) {
    const id = start[0] + n + 'a'
    if (owners.has(id)) throw Error('Overlapping scenario ' + id)
    owners.set(id, pattern)
  }
}

/** @param {string} id @returns {string} */
export function patternKey(id) {
  return owners.get(id) ?? id.slice(0, -1)
}
