// Shape Recognition Engine for semi-free drawing mode

export interface Point {
  x: number
  y: number
}

export interface Path {
  points: Point[]
}

export type RecognizedShape = 
  | 'rectangle' 
  | 'circle' 
  | 'triangle' 
  | 'line' 
  | 'trapezoid' 
  | 'pentagon'
  | 'freehand'

interface ShapeRecognitionResult {
  shape: RecognizedShape
  confidence: number
  bounds: { x: number; y: number; width: number; height: number }
  points: Point[]
}

// Calculate distance between two points
function distance(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  return Math.sqrt(dx * dx + dy * dy)
}

// Calculate angle between three points
function angle(p1: Point, p2: Point, p3: Point): number {
  const a = distance(p2, p3)
  const b = distance(p1, p3)
  const c = distance(p1, p2)
  return Math.acos((a * a + c * c - b * b) / (2 * a * c)) * (180 / Math.PI)
}

// Get bounding box of points
function getBounds(points: Point[]): { x: number; y: number; width: number; height: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  
  points.forEach(p => {
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x)
    maxY = Math.max(maxY, p.y)
  })
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

// Detect if path is a straight line
function isLine(points: Point[], tolerance: number = 10): boolean {
  if (points.length < 3) return true
  
  const start = points[0]
  const end = points[points.length - 1]
  
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]
    // Distance from point to line
    const numerator = Math.abs(
      (end.y - start.y) * p.x - (end.x - start.x) * p.y + end.x * start.y - end.y * start.x
    )
    const denominator = Math.sqrt((end.y - start.y) ** 2 + (end.x - start.x) ** 2)
    const dist = numerator / denominator
    
    if (dist > tolerance) return false
  }
  
  return true
}

// Detect if path is a circle/ellipse
function isCircle(points: Point[], tolerance: number = 0.15): boolean {
  if (points.length < 8) return false
  
  const bounds = getBounds(points)
  const aspectRatio = bounds.width / bounds.height
  
  // Check if aspect ratio is close to 1 (circle) or reasonable ellipse
  if (aspectRatio > 0.7 && aspectRatio < 1.3) {
    // Check if points form a closed loop
    const start = points[0]
    const end = points[points.length - 1]
    const closureDistance = distance(start, end)
    const pathLength = bounds.width + bounds.height
    
    return closureDistance < pathLength * tolerance
  }
  
  return false
}

// Detect if path is a rectangle
function isRectangle(points: Point[], tolerance: number = 20): boolean {
  if (points.length < 4) return false
  
  const bounds = getBounds(points)
  
  // Count how many points are near the edges
  const edgePoints = points.filter(p => {
    const dx = Math.min(Math.abs(p.x - bounds.x), Math.abs(p.x - (bounds.x + bounds.width)))
    const dy = Math.min(Math.abs(p.y - bounds.y), Math.abs(p.y - (bounds.y + bounds.height)))
    return dx < tolerance || dy < tolerance
  })
  
  // If at least 60% of points are on edges, it's likely a rectangle
  return edgePoints.length > points.length * 0.6
}

// Detect if path is a triangle
function isTriangle(points: Point[], tolerance: number = 15): boolean {
  if (points.length < 4) return false
  
  const bounds = getBounds(points)
  const aspectRatio = bounds.width / bounds.height
  
  // Triangles should have moderate aspect ratio
  if (aspectRatio < 0.3 || aspectRatio > 3) return false
  
  // Check for corner points by looking at angles
  const corners: Point[] = []
  const step = Math.max(1, Math.floor(points.length / 10))
  
  for (let i = step; i < points.length - step; i += step) {
    const p1 = points[i - step]
    const p2 = points[i]
    const p3 = points[i + step]
    
    const ang = angle(p1, p2, p3)
    if (ang < 60) {
      corners.push(p2)
    }
  }
  
  // Triangles should have roughly 3 sharp corners
  return corners.length >= 2 && corners.length <= 4
}

// Detect if path is a trapezoid
function isTrapezoid(points: Point[], tolerance: number = 15): boolean {
  if (points.length < 5) return false
  
  const bounds = getBounds(points)
  
  // Count points on top and bottom edges
  const topPoints = points.filter(p => Math.abs(p.y - bounds.y) < tolerance)
  const bottomPoints = points.filter(p => Math.abs(p.y - (bounds.y + bounds.height)) < tolerance)
  
  // Trapezoid has parallel top and bottom
  return topPoints.length > 2 && bottomPoints.length > 2
}

// Detect if path is a pentagon
function isPentagon(points: Point[], tolerance: number = 15): boolean {
  if (points.length < 6) return false
  
  // Find corner points
  const corners: Point[] = []
  const step = Math.max(1, Math.floor(points.length / 15))
  
  for (let i = step; i < points.length - step; i += step) {
    const p1 = points[i - step]
    const p2 = points[i]
    const p3 = points[i + step]
    
    const ang = angle(p1, p2, p3)
    if (ang < 120) { // Sharp corner
      corners.push(p2)
    }
  }
  
  // Pentagon has roughly 5 corners
  return corners.length >= 4 && corners.length <= 6
}

export function recognizeShape(points: Point[]): ShapeRecognitionResult {
  if (points.length < 2) {
    return {
      shape: 'freehand',
      confidence: 0,
      bounds: getBounds(points),
      points,
    }
  }
  
  const bounds = getBounds(points)
  
  // Check shapes in order of likelihood
  if (isLine(points, 15)) {
    return { shape: 'line', confidence: 0.95, bounds, points }
  }
  
  if (isRectangle(points, 20)) {
    return { shape: 'rectangle', confidence: 0.85, bounds, points }
  }
  
  if (isCircle(points, 0.2)) {
    return { shape: 'circle', confidence: 0.85, bounds, points }
  }
  
  if (isTriangle(points, 15)) {
    return { shape: 'triangle', confidence: 0.75, bounds, points }
  }
  
  if (isTrapezoid(points, 15)) {
    return { shape: 'trapezoid', confidence: 0.70, bounds, points }
  }
  
  if (isPentagon(points, 15)) {
    return { shape: 'pentagon', confidence: 0.65, bounds, points }
  }
  
  // Default to freehand
  return { shape: 'freehand', confidence: 0.5, bounds, points }
}

// Create a clean SVG path string for a recognized shape
export function createShapePath(result: ShapeRecognitionResult): string {
  const { shape, bounds } = result
  const { x, y, width, height } = bounds
  const cx = x + width / 2
  const cy = y + height / 2
  
  switch (shape) {
    case 'rectangle':
      return `M${x},${y} L${x + width},${y} L${x + width},${y + height} L${x},${y + height} Z`
    
    case 'circle':
      return `M${cx},${y} A${width / 2},${height / 2} 0 1 0 ${cx},${y + height} A${width / 2},${height / 2} 0 1 0 ${cx},${y}`
    
    case 'triangle':
      return `M${cx},${y} L${x},${y + height} L${x + width},${y + height} Z`
    
    case 'line':
      const start = result.points[0]
      const end = result.points[result.points.length - 1]
      return `M${start.x},${start.y} L${end.x},${end.y}`
    
    case 'trapezoid':
      const trapWidth = width * 0.7
      const trapX = x + (width - trapWidth) / 2
      return `M${x},${y} L${x + width},${y} L${trapX + trapWidth},${y + height} L${trapX},${y + height} Z`
    
    case 'pentagon':
      const angle = (Math.PI * 2) / 5
      const points = []
      for (let i = 0; i < 5; i++) {
        const px = cx + (width / 2) * Math.cos(i * angle - Math.PI / 2)
        const py = cy + (height / 2) * Math.sin(i * angle - Math.PI / 2)
        points.push(`${px},${py}`)
      }
      return `M${points[0]} L${points.join(' L ')} Z`
    
    case 'freehand':
    default:
      // Create a smooth path through the points
      return `M${result.points.map((p, i) => (i === 0 ? `${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ')}`
  }
}
