import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import {
  ArrowLeft,
  RotateCcw,
  ZoomIn,
  Layers,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Convert the 2D floor-plan coordinates into 3D world coordinates.
function toWorldX(x) {
  return (x - 400) / 40
}

function toWorldZ(y) {
  return (y - 277) / 40
}

function ThreeDExplorer() {
  const mountRef = useRef(null)
  const controlsRef = useRef(null)
  const cameraRef = useRef(null)
  const groundGroupRef = useRef(null)
  const firstGroupRef = useRef(null)

  const [selectedFloor, setSelectedFloor] = useState('both')

  useEffect(() => {
    const container = mountRef.current

    if (!container) return

    // Create the scene and camera.
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#d8c9b8')

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )

    camera.position.set(18, 17, 21)
    cameraRef.current = camera

    // Create the renderer.
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    })

    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    container.appendChild(renderer.domElement)

    // Allow users to rotate, zoom and move around the mall.
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.maxPolarAngle = Math.PI / 2.05
    controls.minDistance = 8
    controls.maxDistance = 45
    controls.target.set(0, 2.3, 0)

    controlsRef.current = controls

    // Lighting.
    const ambientLight = new THREE.AmbientLight('#ffffff', 2)
    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight('#ffffff', 2.5)
    mainLight.position.set(10, 20, 10)
    mainLight.castShadow = true
    scene.add(mainLight)

    const fillLight = new THREE.DirectionalLight('#f1d9bd', 1)
    fillLight.position.set(-10, 10, -10)
    scene.add(fillLight)

    // Materials used throughout the mall.
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: '#d6c3ad',
    })

    const darkWallMaterial = new THREE.MeshStandardMaterial({
      color: '#76543b',
    })

    const floorMaterial = new THREE.MeshStandardMaterial({
      color: '#eadfd1',
    })

    const corridorMaterial = new THREE.MeshStandardMaterial({
      color: '#f8f3ec',
    })

    const glassMaterial = new THREE.MeshStandardMaterial({
      color: '#9bbbc5',
      transparent: true,
      opacity: 0.45,
    })

    const furnitureMaterial = new THREE.MeshStandardMaterial({
      color: '#9a704d',
    })

    const darkFurnitureMaterial = new THREE.MeshStandardMaterial({
      color: '#45372d',
    })

    // Create a box with its centre positioned at the given coordinates.
    function addBox(
      group,
      width,
      height,
      depth,
      x,
      y,
      z,
      material,
      castShadow = true
    ) {
      const geometry = new THREE.BoxGeometry(width, height, depth)
      const mesh = new THREE.Mesh(geometry, material)

      mesh.position.set(x, y, z)
      mesh.castShadow = castShadow
      mesh.receiveShadow = true

      group.add(mesh)
      return mesh
    }

    // Add a wall between two points from the 2D floor plan.
    function addWall(group, x1, z1, x2, z2, floorY) {
      const startX = toWorldX(x1)
      const startZ = toWorldZ(z1)
      const endX = toWorldX(x2)
      const endZ = toWorldZ(z2)

      const length = Math.hypot(endX - startX, endZ - startZ)
      const horizontal = Math.abs(z2 - z1) < 0.01

      const wall = addBox(
        group,
        horizontal ? length : 0.15,
        2.4,
        horizontal ? 0.15 : length,
        (startX + endX) / 2,
        floorY + 1.2,
        (startZ + endZ) / 2,
        wallMaterial
      )

      return wall
    }

    // Create text labels that face the camera.
    function addLabel(group, text, x, z, y, size = 1.4) {
      const canvas = document.createElement('canvas')
      canvas.width = 512
      canvas.height = 128

      const context = canvas.getContext('2d')
      context.fillStyle = '#382719'
      context.font = 'bold 42px Arial'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(text, 256, 64)

      const texture = new THREE.CanvasTexture(canvas)
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
      })

      const sprite = new THREE.Sprite(material)
      sprite.position.set(toWorldX(x), y, toWorldZ(z))
      sprite.scale.set(size * 2.8, size * 0.7, 1)

      group.add(sprite)
    }

    // Add simple shelves and counters to make the shops feel occupied.
    function addShopFurniture(group, x, z, floorY) {
      addBox(
        group,
        2.2,
        0.9,
        0.65,
        toWorldX(x),
        floorY + 0.45,
        toWorldZ(z),
        furnitureMaterial
      )

      addBox(
        group,
        1.5,
        0.35,
        0.5,
        toWorldX(x),
        floorY + 1.1,
        toWorldZ(z),
        darkFurnitureMaterial
      )
    }

    // Build one complete mall floor.
    function buildFloor(group, floorY, floorNumber) {
      // Main floor surface.
      addBox(
        group,
        18.25,
        0.25,
        11.6,
        0,
        floorY - 0.125,
        toWorldZ(277),
        floorMaterial,
        false
      )

      // Main horizontal corridor.
      addBox(
        group,
        17.25,
        0.08,
        2.5,
        0,
        floorY + 0.02,
        toWorldZ(290),
        corridorMaterial,
        false
      )

      // Lower connecting corridor.
      addBox(
        group,
        5,
        0.08,
        3.75,
        0,
        floorY + 0.025,
        toWorldZ(415),
        corridorMaterial,
        false
      )

      // Outer walls.
      addWall(group, 35, 45, 765, 45, floorY)
      addWall(group, 35, 45, 35, 510, floorY)
      addWall(group, 765, 45, 765, 510, floorY)
      addWall(group, 35, 510, 365, 510, floorY)
      addWall(group, 435, 510, 765, 510, floorY)

      // Upper shop walls.
      addWall(group, 55, 65, 745, 65, floorY)
      addWall(group, 55, 65, 55, 240, floorY)
      addWall(group, 265, 65, 265, 240, floorY)
      addWall(group, 285, 65, 285, 240, floorY)
      addWall(group, 515, 65, 515, 240, floorY)
      addWall(group, 535, 65, 535, 240, floorY)
      addWall(group, 745, 65, 745, 240, floorY)

      // Leave openings for the three upper shop entrances.
      addWall(group, 55, 240, 165, 240, floorY)
      addWall(group, 215, 240, 365, 240, floorY)
      addWall(group, 435, 240, 575, 240, floorY)
      addWall(group, 645, 240, 745, 240, floorY)

      // Lower facility walls.
      addWall(group, 55, 340, 265, 340, floorY)
      addWall(group, 535, 340, 745, 340, floorY)

      addWall(group, 55, 340, 55, 490, floorY)
      addWall(group, 745, 340, 745, 490, floorY)

      // Door openings on the sides of the lower facilities.
      addWall(group, 265, 340, 265, 360, floorY)
      addWall(group, 265, 400, 265, 490, floorY)
      addWall(group, 535, 340, 535, 360, floorY)
      addWall(group, 535, 400, 535, 490, floorY)

      addWall(group, 55, 490, 265, 490, floorY)
      addWall(group, 535, 490, 745, 490, floorY)

      // Shop names.
      const upperNames =
        floorNumber === 0
          ? ['FASHION BOUTIQUE', 'ELECTRONICS', 'SUPERMARKET']
          : ['FOOD COURT', 'CINEMA', 'BOOKSTORE']

      addLabel(group, upperNames[0], 160, 155, floorY + 2.15)
      addLabel(group, upperNames[1], 400, 155, floorY + 2.15)
      addLabel(group, upperNames[2], 640, 155, floorY + 2.15)

      const lowerNames =
        floorNumber === 0
          ? ['INFORMATION DESK', 'RESTROOMS']
          : ['KIDS ZONE', 'RESTROOMS']

      addLabel(group, lowerNames[0], 160, 415, floorY + 2.15)
      addLabel(group, lowerNames[1], 640, 415, floorY + 2.15)

      addLabel(group, 'MAIN CORRIDOR', 400, 290, floorY + 0.4, 1)

      // Simple furniture inside the shops.
      addShopFurniture(group, 120, 185, floorY)
      addShopFurniture(group, 400, 190, floorY)
      addShopFurniture(group, 680, 185, floorY)

      // A few display shelves in the shops.
      addBox(
        group, 0.7, 1.5, 1.8,
        toWorldX(100), floorY + 0.75, toWorldZ(115),
        darkFurnitureMaterial
      )

      addBox(
        group, 0.7, 1.5, 1.8,
        toWorldX(700), floorY + 0.75, toWorldZ(115),
        darkFurnitureMaterial
      )

      // Entrance marker.
      addBox(
        group,
        1.7,
        0.15,
        0.25,
        0,
        floorY + 0.12,
        toWorldZ(500),
        darkWallMaterial
      )

      addLabel(group, 'MAIN ENTRANCE', 400, 500, floorY + 0.7, 0.9)
    }

    // Separate groups make it possible to show one floor at a time.
    const groundGroup = new THREE.Group()
    const firstGroup = new THREE.Group()

    scene.add(groundGroup)
    scene.add(firstGroup)

    groundGroupRef.current = groundGroup
    firstGroupRef.current = firstGroup

    buildFloor(groundGroup, 0, 0)
    buildFloor(firstGroup, 5, 1)

    // Make the first-floor platform slightly transparent.
    firstGroup.traverse((object) => {
      if (object.isMesh && object.geometry.type === 'BoxGeometry') {
        if (object.position.y < 5) {
          object.material = object.material.clone()
          object.material.transparent = true
          object.material.opacity = 0.78
          object.material.depthWrite = false
        }
      }
    })

    // Build the central escalator connecting the two floors.
    const escalatorGroup = new THREE.Group()
    scene.add(escalatorGroup)

    const stepCount = 16

    for (let i = 0; i < stepCount; i++) {
      const progress = i / (stepCount - 1)
      const stepY = 0.25 + progress * 4.5
      const stepZ = toWorldZ(380) - progress * 2.5

      addBox(
        escalatorGroup,
        1.4,
        0.16,
        0.32,
        0,
        stepY,
        stepZ,
        darkFurnitureMaterial
      )
    }

    // Escalator side rails.
    addBox(
      escalatorGroup,
      0.12,
      4.7,
      0.15,
      -0.85,
      2.5,
      toWorldZ(320),
      glassMaterial
    )

    addBox(
      escalatorGroup,
      0.12,
      4.7,
      0.15,
      0.85,
      2.5,
      toWorldZ(320),
      glassMaterial
    )

    addLabel(escalatorGroup, 'ESCALATOR', 400, 365, 5.4, 0.9)

    // Add a ground grid for visual reference.
    const grid = new THREE.GridHelper(30, 30, '#9b8068', '#c8b6a3')
    grid.position.y = -0.28
    scene.add(grid)

    // Keep the model correctly sized when the browser changes size.
    function handleResize() {
      if (!container) return

      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    // Render the scene continuously so OrbitControls work smoothly.
    let animationFrame

    function animate() {
      animationFrame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    // Clean up Three.js resources when leaving the page.
    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', handleResize)

      controls.dispose()
      renderer.dispose()

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material]

          materials.forEach((material) => {
            if (material.map) material.map.dispose()
            material.dispose()
          })
        }
      })

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }

      controlsRef.current = null
      cameraRef.current = null
      groundGroupRef.current = null
      firstGroupRef.current = null
    }
  }, [])

  // Show both floors or isolate the selected floor.
  useEffect(() => {
    if (!groundGroupRef.current || !firstGroupRef.current) return

    groundGroupRef.current.visible =
      selectedFloor === 'both' || selectedFloor === 'ground'

    firstGroupRef.current.visible =
      selectedFloor === 'both' || selectedFloor === 'first'
  }, [selectedFloor])

  function resetCamera() {
    if (!cameraRef.current || !controlsRef.current) return

    cameraRef.current.position.set(18, 17, 21)
    controlsRef.current.target.set(0, 2.3, 0)
    controlsRef.current.update()
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <Navbar />

      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-5 py-6">
          <Link
            to="/2d-navigation"
            className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:underline"
          >
            <ArrowLeft size={16} />
            Back to 2D Navigation
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
                Blueprint Shopping Mall
              </p>

              <h1 className="text-2xl font-bold">
                3D Mall Explorer
              </h1>

              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Explore the two-floor mall in an interactive 3D view.
              </p>
            </div>

            <button
              onClick={resetCamera}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-3 text-sm font-semibold hover:bg-[var(--surface-elevated)]"
            >
              <RotateCcw size={17} />
              Reset View
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-4">
            <div className="flex items-center gap-2">
              <Layers size={19} className="text-[var(--primary)]" />
              <h2 className="font-bold">Floor Visibility</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'both', label: 'Both Floors' },
                { id: 'ground', label: 'Ground Floor' },
                { id: 'first', label: 'First Floor' },
              ].map((floor) => (
                <button
                  key={floor.id}
                  onClick={() => setSelectedFloor(floor.id)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    selectedFloor === floor.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'border border-[var(--border)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {floor.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={mountRef}
            className="h-[430px] w-full bg-[#d8c9b8] sm:h-[600px]"
          />

          <div className="flex flex-wrap items-center gap-5 border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-2">
              <ZoomIn size={15} />
              Scroll to zoom
            </span>

            <span>Drag to rotate</span>
            <span>Right-click and drag to move</span>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--text-secondary)]">Building</p>
            <h3 className="mt-1 font-bold">Blueprint Shopping Mall</h3>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--text-secondary)]">Levels</p>
            <h3 className="mt-1 font-bold">2 Floors</h3>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--text-secondary)]">Navigation</p>
            <h3 className="mt-1 font-bold">Connected by Escalator</h3>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default ThreeDExplorer