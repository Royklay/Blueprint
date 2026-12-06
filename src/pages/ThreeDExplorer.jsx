import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RotateCcw, Layers, Map } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function ThreeDExplorer() {
  const mountRef = useRef(null)
  const floorGroupsRef = useRef([])
  const controlsRef = useRef(null)

  const [selectedFloor, setSelectedFloor] = useState(1)

  // Create the 3D building when the page loads.
  useEffect(() => {
    const container = mountRef.current

    if (!container) return

    // Set up the 3D scene, camera and renderer.
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#E8DDD1')

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )

    camera.position.set(9, 8, 12)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Add lighting so the building is clearly visible.
    const ambientLight = new THREE.AmbientLight(0xffffff, 2)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
    directionalLight.position.set(8, 12, 8)
    scene.add(directionalLight)

    // Allow users to rotate and zoom the building with their mouse.
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = 8
    controls.maxDistance = 25
    controls.maxPolarAngle = Math.PI / 2

    controlsRef.current = controls

    // Create the ground underneath the building.
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.2, 7),
      new THREE.MeshStandardMaterial({ color: '#D5C7BA' })
    )

    ground.position.y = -0.2
    scene.add(ground)

    // Store the three floors so we can highlight the selected one.
    floorGroupsRef.current = []

    // Create a simple three-floor office building.
    for (let floor = 1; floor <= 3; floor++) {
      const floorGroup = new THREE.Group()
      const height = floor * 2

      // Create the floor slab.
      const floorMaterial = new THREE.MeshStandardMaterial({
        color: '#C89B6E',
        roughness: 0.7
      })

      const floorPlate = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.18, 4),
        floorMaterial
      )

      floorPlate.position.y = height
      floorPlate.userData.isFloorPlate = true
      floorGroup.add(floorPlate)

      // Create four corner columns.
      const columnMaterial = new THREE.MeshStandardMaterial({
        color: '#8A5A32'
      })

      const positions = [
        [-2.4, 0, -1.9],
        [2.4, 0, -1.9],
        [-2.4, 0, 1.9],
        [2.4, 0, 1.9]
      ]

      positions.forEach(([x, , z]) => {
        const column = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 2, 0.2),
          columnMaterial
        )

        column.position.set(x, height + 1, z)
        floorGroup.add(column)
      })

      // Add simple glass walls around the floor.
      const glassMaterial = new THREE.MeshStandardMaterial({
        color: '#B7C9D0',
        transparent: true,
        opacity: 0.65,
        roughness: 0.25
      })

      const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 1.8, 0.08),
        glassMaterial
      )

      frontWall.position.set(0, height + 1, 1.9)
      floorGroup.add(frontWall)

      const backWall = frontWall.clone()
      backWall.position.z = -1.9
      floorGroup.add(backWall)

      const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.8, 3.8),
        glassMaterial
      )

      sideWall.position.set(-2.4, height + 1, 0)
      floorGroup.add(sideWall)

      const oppositeWall = sideWall.clone()
      oppositeWall.position.x = 2.4
      floorGroup.add(oppositeWall)

      scene.add(floorGroup)
      floorGroupsRef.current.push(floorGroup)
    }

    // Create the roof.
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.2, 4.2),
      new THREE.MeshStandardMaterial({ color: '#8A5A32' })
    )

    roof.position.y = 7
    scene.add(roof)

    // Highlight the first selected floor.
    floorGroupsRef.current.forEach((group, index) => {
      group.traverse((object) => {
        if (object.userData.isFloorPlate) {
          object.material.color.set(
            index === selectedFloor - 1 ? '#C89B6E' : '#A9A9A9'
          )
        }
      })
    })

    // Keep the 3D view responsive when the browser changes size.
    function handleResize() {
      if (!container) return

      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    // Keep rendering the scene while the page is open.
    let animationFrame

    function animate() {
      animationFrame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    // Clean up the scene when leaving the page.
    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', handleResize)

      controls.dispose()
      renderer.dispose()

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }

      floorGroupsRef.current = []
    }
  }, [])

  // Update the selected floor's appearance.
  useEffect(() => {
    floorGroupsRef.current.forEach((group, index) => {
      group.traverse((object) => {
        if (object.userData.isFloorPlate) {
          object.material.color.set(
            index === selectedFloor - 1 ? '#C89B6E' : '#A9A9A9'
          )
        }
      })
    })
  }, [selectedFloor])

  // Return the camera to its original viewing position.
  function resetView() {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">

        {/* Page heading and description */}
        <section className="border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">
                  3D Building Explorer
                </h1>

                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Explore a simple three-floor office building in 3D.
                </p>
              </div>

              <Link
                to="/2d-navigation"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-white hover:opacity-90 transition"
              >
                <Map size={18} />
                Switch to 2D Navigation
              </Link>
            </div>
          </div>
        </section>

        {/* Main building viewer and floor selector */}
        <section className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Three.js viewing area */}
            <div className="lg:col-span-9 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <div
                ref={mountRef}
                className="w-full h-[420px] md:h-[550px]"
              />

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] p-4">
                <p className="text-sm text-[var(--text-secondary)]">
                  Drag to rotate. Scroll to zoom.
                </p>

                <button
                  onClick={resetView}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:bg-[var(--surface-elevated)]"
                >
                  <RotateCcw size={16} />
                  Reset View
                </button>
              </div>
            </div>

            {/* Floor selection panel */}
            <aside className="lg:col-span-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex items-center gap-2 mb-5">
                  <Layers size={20} className="text-[var(--primary)]" />
                  <h2 className="font-semibold text-lg">Select Floor</h2>
                </div>

                <div className="space-y-3">
                  {[3, 2, 1].map((floor) => (
                    <button
                      key={floor}
                      onClick={() => setSelectedFloor(floor)}
                      className={`w-full rounded-lg border p-4 text-left transition ${
                        selectedFloor === floor
                          ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                          : 'border-[var(--border)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      <span className="block font-medium">
                        Floor {floor}
                      </span>

                      <span className={`block text-xs mt-1 ${
                        selectedFloor === floor
                          ? 'text-white/80'
                          : 'text-[var(--text-secondary)]'
                      }`}>
                        {floor === 1
                          ? 'Ground Floor'
                          : `Office Level ${floor}`}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Information about the selected floor */}
                <div className="mt-6 border-t border-[var(--border)] pt-5">
                  <h3 className="font-semibold mb-2">
                    Selected Floor
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)]">
                    Floor {selectedFloor}
                  </p>

                  <p className="text-xs text-[var(--text-secondary)] mt-3">
                    This is a demonstration building. Real floor plans and
                    room information will be connected later.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default ThreeDExplorer