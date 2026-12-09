import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RotateCcw, Map, Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function ThreeDExplorer() {
  const mountRef = useRef(null)
  const controlsRef = useRef(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#E9DED1')

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    camera.position.set(13, 13, 17)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 2))

    const sunlight = new THREE.DirectionalLight(0xffffff, 2.5)
    sunlight.position.set(8, 16, 10)
    sunlight.castShadow = true
    scene.add(sunlight)

    // Camera controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.minDistance = 9
    controls.maxDistance = 30
    controls.maxPolarAngle = Math.PI / 2.05
    controls.target.set(0, 0, 0)
    controlsRef.current = controls

    const materials = {
      floor: new THREE.MeshStandardMaterial({ color: '#E5D2BE', roughness: 0.9 }),
      corridor: new THREE.MeshStandardMaterial({ color: '#F9F5EF', roughness: 0.9 }),
      wall: new THREE.MeshStandardMaterial({ color: '#8A5A32', roughness: 0.8 }),
      roomWall: new THREE.MeshStandardMaterial({ color: '#C89B6E', roughness: 0.8 }),
      glass: new THREE.MeshStandardMaterial({
        color: '#B7C9D0',
        transparent: true,
        opacity: 0.35,
        roughness: 0.2,
      }),
      furniture: new THREE.MeshStandardMaterial({ color: '#765035' }),
      darkFurniture: new THREE.MeshStandardMaterial({ color: '#39291D' }),
    }

    // Helper for adding 3D boxes.
    function addBox(width, height, depth, x, y, z, material, castShadow = true) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
      )
      mesh.position.set(x, y, z)
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      scene.add(mesh)
      return mesh
    }

    // Building floor: same proportions as the 2D floor plan.
    addBox(20, 0.35, 12, 0, -0.25, 0, materials.floor, false)

    // Main corridor and connecting corridor.
    addBox(18.5, 0.04, 2.5, 0, 0, 0, materials.corridor, false)
    addBox(5, 0.04, 3.8, 0, 0, 3.1, materials.corridor, false)

    // Outer walls. The front side has an entrance opening.
    addBox(20, 1.8, 0.25, 0, 0.9, -6, materials.wall)
    addBox(0.25, 1.8, 12, -10, 0.9, 0, materials.wall)
    addBox(0.25, 1.8, 12, 10, 0.9, 0, materials.wall)
    addBox(7.5, 1.8, 0.25, -6.25, 0.9, 6, materials.wall)
    addBox(7.5, 1.8, 0.25, 6.25, 0.9, 6, materials.wall)

    // Room partitions corresponding to the 2D floor plan.
    // Conference Room
    addBox(0.18, 1.8, 4.5, -6.5, 0.9, -3.75, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -8.25, 0.9, -6, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -8.25, 0.9, -1.5, materials.roomWall)

    // Office 101
    addBox(0.18, 1.8, 4.5, 0, 0.9, -3.75, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -2.25, 0.9, -6, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -2.25, 0.9, -1.5, materials.roomWall)

    // Office 102
    addBox(0.18, 1.8, 4.5, 6.5, 0.9, -3.75, materials.roomWall)
    addBox(4.5, 1.8, 0.18, 8.25, 0.9, -6, materials.roomWall)
    addBox(4.5, 1.8, 0.18, 8.25, 0.9, -1.5, materials.roomWall)

    // Reception and staff rooms at the front of the building.
    addBox(0.18, 1.8, 3.3, -6.5, 0.9, 4.35, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -8.25, 0.9, 6, materials.roomWall)
    addBox(4.5, 1.8, 0.18, -8.25, 0.9, 2.7, materials.roomWall)

    addBox(0.18, 1.8, 3.3, 6.5, 0.9, 4.35, materials.roomWall)
    addBox(4.5, 1.8, 0.18, 8.25, 0.9, 6, materials.roomWall)
    addBox(4.5, 1.8, 0.18, 8.25, 0.9, 2.7, materials.roomWall)

    // Simple furniture to make each room easier to recognise.
    // Conference table and chairs
    addBox(2.2, 0.18, 1, -8.25, 0.65, -3.8, materials.furniture)
    addBox(0.45, 0.5, 0.45, -9, 0.45, -3.8, materials.darkFurniture)
    addBox(0.45, 0.5, 0.45, -7.5, 0.45, -3.8, materials.darkFurniture)

    // Office 101 desk
    addBox(2, 0.18, 1, -2.3, 0.65, -3.8, materials.furniture)
    addBox(0.5, 0.7, 0.5, -2.3, 0.4, -2.8, materials.darkFurniture)

    // Office 102 desk
    addBox(2, 0.18, 1, 8.2, 0.65, -3.8, materials.furniture)
    addBox(0.5, 0.7, 0.5, 8.2, 0.4, -2.8, materials.darkFurniture)

    // Reception desk
    addBox(2.4, 0.25, 0.8, -8.1, 0.7, 4.5, materials.furniture)

    // Break room table
    addBox(1.8, 0.18, 1, 0, 0.65, 4.2, materials.furniture)

    // Restroom divider walls and simple fixtures
    addBox(0.15, 1.5, 1.2, 8.5, 0.75, 3.5, materials.roomWall)
    addBox(0.15, 1.5, 1.2, 8.5, 0.75, 5, materials.roomWall)

    // A clear entrance marker.
    const entranceMarker = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.06, 0.3),
      new THREE.MeshStandardMaterial({ color: '#15803D' })
    )
    entranceMarker.position.set(0, 0.03, 6)
    scene.add(entranceMarker)

    // Add a few transparent outer windows.
    addBox(3, 1, 0.06, -3, 1.15, -6.14, materials.glass, false)
    addBox(3, 1, 0.06, 3, 1.15, -6.14, materials.glass, false)

    // Responsive renderer.
    function handleResize() {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    let animationFrame

    function animate() {
      animationFrame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', handleResize)
      controls.dispose()
      renderer.dispose()

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
      })

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  function resetView() {
    controlsRef.current?.reset()
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
        <section className="border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-7xl px-6 py-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
                  Blueprint Office Centre
                </p>
                <h1 className="text-2xl font-bold md:text-3xl">3D Building Explorer</h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Explore the same ground-floor layout shown in the 2D navigation.
                </p>
              </div>

              <Link to="/2d-navigation" className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-white hover:opacity-90">
                <Map size={18} />
                Switch to 2D Navigation
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-8">
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-4">
              <div className="flex items-center gap-2">
                <Building2 size={20} className="text-[var(--primary)]" />
                <div>
                  <h2 className="font-semibold">Blueprint Office Centre</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Ground Floor · 2D-matched demonstration model</p>
                </div>
              </div>

              <button onClick={resetView} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:bg-[var(--surface-elevated)]">
                <RotateCcw size={16} />
                Reset View
              </button>
            </div>

            <div ref={mountRef} className="h-[480px] w-full sm:h-[600px]" />

            <div className="border-t border-[var(--border)] p-4">
              <p className="text-sm text-[var(--text-secondary)]">
                Drag to rotate the building. Scroll to zoom in and out. This is a simplified 3D representation of the same room arrangement used in the 2D floor plan.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ['Conference Room', 'Meeting and discussion space'],
              ['Offices 101 and 102', 'Private working spaces'],
              ['Reception and Facilities', 'Entrance, break room and restrooms'],
            ].map(([title, description]) => (
              <div key={title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default ThreeDExplorer