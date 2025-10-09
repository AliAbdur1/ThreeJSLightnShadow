import React, { useEffect, useRef } from 'react'
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper.js';
import { colorSpaceToWorking } from 'three/tsl';

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
};

function LightComponent() {
    const canvasRef = useRef(null);

  useEffect(() => {
    // Debug GUI
    const gui = new GUI({
      title: 'Debug UI Settings',
      width: 300,
      closeFolders: true
    });
    gui.close();

    const toggleGUI = (event) => {
      if (event.key === 'h') {
        gui.show(gui._hidden); // toggle debug UI
      }
    };
    window.addEventListener('keydown', toggleGUI);

    
    // Scene
    const scene = new THREE.Scene();
        /**
     * Lights
     */
   const ambientLight = new THREE.AmbientLight()
   ambientLight.color = new THREE.Color(0xffffff)
   ambientLight.intensity = 1
   

   const directionalLight1 = new THREE.DirectionalLight(0x00fffc, 0.9)
   directionalLight1.position.set(1, 0.25, 0)
   directionalLight1.castShadow = true
   directionalLight1.shadow.mapSize.width = 1024 * 2 // can also make shadows blurry by dividing by 2 instead of multiplying
   directionalLight1.shadow.mapSize.height = 1024 * 2
   directionalLight1.shadow.camera.left = -2
   directionalLight1.shadow.camera.right = 2
   directionalLight1.shadow.camera.top = 2
   directionalLight1.shadow.camera.bottom = -2
   directionalLight1.shadow.camera.near = 1
   directionalLight1.shadow.camera.far = 6
   directionalLight1.shadow.radius = 10

   const directionalLightCamHelper = new THREE.CameraHelper(directionalLight1.shadow.camera)
   directionalLightCamHelper.visible = false
   scene.add(directionalLightCamHelper)
   

   const hemisphereLight = new THREE.HemisphereLight(0xff0000, 0x0000ff, 0.6) // hemilite takes 3 parameters: color1, color2, intensity. ff0000 is red, 0000ff is blue
   scene.add(hemisphereLight, directionalLight1, ambientLight)

   const pointLight1 = new THREE.PointLight(0xff9000, 1.5)
   pointLight1.position.set(-1, 2, -2)
   pointLight1.castShadow = true
   scene.add(pointLight1)

   const rectAreaLight = new THREE.RectAreaLight(0x4e00ff, 6, 1, 1)
   rectAreaLight.position.set(-1.5, 0, 1.5)
//    rectAreaLight.lookAt(new THREE.Vector3()) <-- this points the rectarea light to the center of the scene
   scene.add(rectAreaLight)

   const spotLight1 = new THREE.SpotLight(0x78ff00, 4.5, 10, Math.PI * 0.1, 0.25, 1) // spotlight takes 6 parameters: color, intensity, distance, angle(concentration), penumbra(edge sharpness), decay(light falloff)
   spotLight1.position.set(0, 2, 3)
   spotLight1.castShadow = true
   scene.add(spotLight1, spotLight1.target) // must add a spotlight target to scene to move it around
   const spotLightCamHelper = new THREE.CameraHelper(spotLight1.shadow.camera)
   spotLight1.shadow.mapSize.width = 1024 / 2 // can also make shadows blurry by dividing by 2 instead of multiplying
   spotLight1.shadow.camera.fov = 30
   spotLight1.shadow.camera.near = 1
   spotLight1.shadow.camera.far = 6
   scene.add(spotLightCamHelper)

   const hemilitehelper = new THREE.HemisphereLightHelper(hemisphereLight, 0.2) // params are the hemi-lite to manipulate and the size
   const dirLightHelper = new THREE.DirectionalLightHelper(directionalLight1, 0.2)
   const pointLHelper = new THREE.PointLightHelper(pointLight1, 0.2)
   const rectAreaLightHelper = new RectAreaLightHelper(rectAreaLight)
   
    //   gui.add(hemilitehelper, 'visible').name('Hemisphere Light Helper')
    //   gui.add(pointLHelper, 'visible').name('Point Light 1 Helper')
    //   gui.add(rectAreaLightHelper, 'visible').name('Rect Area Light Helper')
    //   gui.add(dirLightHelper, 'visible').name('Directional Light 1 Helper')
   //  wierd bug with the helpers where unticking the last helper causes everything to move to the center...

//    const helpers = {
//     hemi: hemilitehelper,
//     dir: dirLightHelper,
//     point: pointLHelper,
//     rect: rectAreaLightHelper
//    };

//    Object.entries(helpers).forEach(([key, helper]) => {
//         gui.add(helper, 'visible').name(`${key} helper visible`).onChange(value => {
//             // Keep them in the scene, just hide
//             helper.visible = value;
//             // Force an update so the matrix stays valid
//         });
//     });

    const helperFolder = gui.addFolder('Helpers');
    let showHelpers = { value: true };
    helperFolder.add(showHelpers, 'value').name('Show All Helpers').onChange(v => {
    [hemilitehelper, dirLightHelper, pointLHelper, rectAreaLightHelper, spotLightCamHelper].forEach(h => h.visible = v);
    });

    const lightFolder = gui.addFolder('Lights');
   lightFolder.add(hemisphereLight, 'intensity').min(0).max(1).step(0.001).name('Hemisphere Light Intensity')
   lightFolder.add(directionalLight1, 'intensity').min(0).max(3).step(0.001).name('Directional Light 1 Intensity')
   lightFolder.add(ambientLight, 'intensity').min(0).max(3).step(0.001).name('Ambient Light Intensity')
   lightFolder.add(rectAreaLight, 'intensity').min(0).max(3).step(0.001).name('Rect Area Light Intensity')
   gui.add(rectAreaLight.position, 'x').min(- 5).max(5).step(0.001).name('Rect Area Light X Position')
   gui.add(rectAreaLight.position, 'y').min(- 5).max(5).step(0.001).name('Rect Area Light Y Position')
   gui.add(rectAreaLight.position, 'z').min(- 5).max(5).step(0.001).name('Rect Area Light Z Position')
   gui.add(rectAreaLight, 'width').min(0).max(10).step(0.001).name('Rect Area Light Width')
   gui.add(rectAreaLight.rotation, 'y').min(0).max(6.3).step(0.001).name('Rect Area Light Rotate Y')
   lightFolder.add(spotLight1, 'intensity').min(0).max(3).step(0.001).name('Spot Light 1 Intensity')
   gui.add(spotLight1.target.position, 'x').min(- 5).max(5).step(0.001).name('Spot Light 1 X Position')
   gui.add(spotLight1.target.position, 'y').min(- 5).max(5).step(0.001).name('Spot Light 1 Y Position')
   gui.add(spotLight1.target.position, 'z').min(- 5).max(5).step(0.001).name('Spot Light 1 Z Position')
   lightFolder.add(pointLight1, 'intensity').min(0).max(3).step(0.001).name('Point Light 1 Intensity')
   gui.add(pointLight1.position, 'x').min(- 5).max(5).step(0.001).name('Point Light 1 X Position')
   gui.add(pointLight1.position, 'y').min(- 5).max(5).step(0.001).name('Point Light 1 Y Position')
   gui.add(pointLight1.position, 'z').min(- 5).max(5).step(0.001).name('Point Light 1 Z Position')
   
   scene.add(hemilitehelper, pointLHelper, dirLightHelper, rectAreaLightHelper)
   /**
     * Objects
     */
    // Material
    const material = new THREE.MeshStandardMaterial()
    material.roughness = 0.4
    const material2 = new THREE.MeshStandardMaterial()

    // Objects
    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 32, 32),
        material
    )
    sphere.castShadow = true
    sphere.receiveShadow = true
    sphere.position.x = - 1.5

    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.75, 0.75),
        material
    )
    cube.castShadow = true
    cube.receiveShadow = true

    const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.2, 32, 64),
        material
    )
    torus.castShadow = true
    torus.receiveShadow = true
    torus.position.x = 1.5

    const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 5),
        material
    )
    plane.receiveShadow = true
    plane.rotation.x = - Math.PI * 0.5
    plane.position.y = - 0.65

    const sphereTwo = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 32, 32),
        material
    )
    sphereTwo.castShadow = false
    sphereTwo.receiveShadow = false
    sphereTwo.position.x = 5

    // Textures for plane
    const textureLoader = new THREE.TextureLoader()
    const bakedShadow = textureLoader.load('./textures/bakedShadow.jpg')
    const simpleShadow = textureLoader.load('./textures/simpleShadow.png')
    bakedShadow.colorSpace = THREE.SRGBColorSpace

    const planeTwo = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 5),
        material2
    )
    planeTwo.receiveShadow = false
    planeTwo.rotation.x = - Math.PI * 0.5
    planeTwo.position.x = 5
    planeTwo.position.y = - 0.65

    const sphereShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            alphaMap: simpleShadow
        })
    )
    sphereShadow.position.x = sphereTwo.position.x;
    sphereShadow.position.z = sphereTwo.position.z;
    sphereShadow.rotation.x = - Math.PI * 0.5
    sphereShadow.position.y = planeTwo.position.y + 0.03

    // Obj positions

    const objectpositions = gui.addFolder('Object Positions');
    let objPos = { x: 0, y: 0, z: 0 };

    objectpositions.add(objPos, 'x').min(-5).max(5).step(0.01).name('Cube X Position').onChange(v => {
    cube.position.x = v;
    });
    objectpositions.add(objPos, 'y').min(-5).max(5).step(0.01).name('Cube Y Position').onChange(v => {
    cube.position.y = v;
    });
    objectpositions.add(objPos, 'z').min(-5).max(5).step(0.01).name('Cube Z Position').onChange(v => {
    cube.position.z = v;
    });
    
    objectpositions.add(objPos, 'x').min(-5).max(5).step(0.01).name('Shpere X Position').onChange(v => {
    sphere.position.x = v;
    });
    objectpositions.add(objPos, 'y').min(-5).max(5).step(0.01).name('Shpere Y Position').onChange(v => {
    sphere.position.y = v;
    });
    objectpositions.add(objPos, 'z').min(-5).max(5).step(0.01).name('Shpere Z Position').onChange(v => {
    sphere.position.z = v;
    });

    objectpositions.add(objPos, 'x').min(-5).max(5).step(0.01).name(' Torus X Position').onChange(v => {
    torus.position.x = v;
    });
    objectpositions.add(objPos, 'y').min(-5).max(5).step(0.01).name(' Torus Y Position').onChange(v => {
    torus.position.y = v;
    });
    objectpositions.add(objPos, 'z').min(-5).max(5).step(0.01).name(' Torus Z Position').onChange(v => {
    torus.position.z = v;
    });

    scene.add(sphere, cube, torus, plane, planeTwo, sphereTwo, sphereShadow)

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      sizes.width / sizes.height,
      0.1,
      1000
    );
    camera.position.z = 3;
    scene.add(camera);

    

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current
    });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 1);
    renderer.shadowMap.enabled = true
    

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Resize handler
    const handleResize = () => {
      sizes.width = window.innerWidth;
      sizes.height = window.innerHeight;
      camera.aspect = sizes.width / sizes.height;
      camera.updateProjectionMatrix();
      renderer.setSize(sizes.width, sizes.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      console.log('window is resized');
    };
    window.addEventListener('resize', handleResize);

    // Fullscreen toggle
    const handleDblClick = () => {
      const fullscreenElement =
        document.fullscreenElement || document.webkitFullscreenElement;

      if (!fullscreenElement) {
        if (canvasRef.current.requestFullscreen) {
          canvasRef.current.requestFullscreen();
        } else if (canvasRef.current.webkitRequestFullscreen) {
          canvasRef.current.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
      console.log('double clicked');
    };
    window.addEventListener('dblclick', handleDblClick);

    // Animation loop
    const clock = new THREE.Clock();
    const tick = () => {
      const elapsedTime = clock.getElapsedTime();

      sphereTwo.position.x = Math.cos(elapsedTime) * 1.5 + 4;
      sphereTwo.position.z = Math.sin(elapsedTime) * 1.5;
      sphereTwo.position.y = Math.abs(Math.sin(elapsedTime * 3));

      sphereShadow.position.x = sphereTwo.position.x
      sphereShadow.position.z = sphereTwo.position.z
      sphereShadow.material.opacity = (1 - sphereTwo.position.y) * 0.3
      const scale = 1 + sphereTwo.position.y * 0.5;
    sphereShadow.scale.set(scale, scale, scale);

      // Example animation
      cube.rotation.y = elapsedTime;
      cube.rotation.x = elapsedTime * 0.5;

      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    tick();

    return () => {
      gui.destroy();
      window.removeEventListener('keydown', toggleGUI);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('dblclick', handleDblClick);
      renderer.dispose();
      hemilitehelper.dispose();
      pointLHelper.dispose();
      dirLightHelper.dispose();
      rectAreaLightHelper.dispose();

      // geometry.dispose();
      // material.dispose();
    };

}, []);

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="exampleOnScreen"
        id="example_canvas"
      ></canvas>
    </div>
  )
}

export default LightComponent

