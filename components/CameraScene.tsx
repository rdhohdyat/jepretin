"use client";

import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei/core/Gltf";
import { useTexture } from "@react-three/drei/core/Texture";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CameraProps } from "./InstantCamera";

function Lighting() {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(room, 0.045, 0.1, 100, { size: 128 });
    const previous = scene.environment;
    Object.assign(scene, { environment: target.texture });
    room.dispose();
    pmrem.dispose();
    invalidate();
    return () => {
      Object.assign(scene, { environment: previous });
      target.dispose();
    };
  }, [gl, scene, invalidate]);
  return (
    <>
      <hemisphereLight args={["#fff8ed", "#b2bafa", 0.55]} />
      <directionalLight position={[-4, 6, 5]} intensity={1.48} />
      <directionalLight position={[4, 3, -3]} intensity={1.9} color="#eef2ff" />
    </>
  );
}

function Demo(props: CameraProps) {
  const photos = useTexture("/poses.png");
  const strip = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 460;
    canvas.height = 686;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 460, 686);
    for (const [i, row] of [1, 0].entries()) {
      ctx.drawImage(
        photos.image as HTMLImageElement,
        2,
        row * 313 + 2,
        414,
        309,
        20,
        20 + i * 332,
        420,
        314,
      );
    }
    return canvas;
  }, [photos]);
  return <Model {...props} paper={strip} />;
}

function CameraBody({ motion }: { motion: { current: { press: number } } }) {
  const { scene } = useGLTF("/jepretin.glb", false, false);
  const body = useMemo(() => scene.clone(), [scene]);
  const shutter = useRef<THREE.Object3D | undefined>(undefined);
  useLayoutEffect(() => {
    shutter.current = body.getObjectByName("Shutter");
  }, [body]);
  const logo = useTexture("/brand/jepretin.png");
  const flash = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const { press } = motion.current;
    if (shutter.current) shutter.current.position.y = 1.76 - press * 0.12;
    flash.current!.opacity = press ** 4;
    light.current!.intensity = 6 * press ** 4;
  });
  return (
    <>
      <primitive object={body} />
      <mesh position={[1.33, 1.19, 0.797]}>
        <planeGeometry args={[1.27, 0.267]} />
        <meshBasicMaterial map={logo} transparent toneMapped={false} />
      </mesh>
      <mesh position={[-1.43, 0.974, 0.94]}>
        <planeGeometry args={[0.94, 0.44]} />
        <meshBasicMaterial
          ref={flash}
          transparent
          color="white"
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[-1.43, 0.974, 1.5]}
        intensity={0}
        distance={4}
      />
    </>
  );
}

// The counter sits just in front of the curved lens glass on the GLB.
function LensCounter({ seconds }: { seconds: number }) {
  const label = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#101938";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#ffda46";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "900 " + (seconds === 10 ? 146 : 190) + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fffaf0";
    ctx.fillText(String(seconds), 128, 138);
    return canvas;
  }, [seconds]);
  return (
    <mesh position={[0.36, -0.035, 1.505]}>
      <circleGeometry args={[0.91, 64]} />
      <meshBasicMaterial toneMapped={false}>
        <canvasTexture
          attach="map"
          args={[label]}
          colorSpace={THREE.SRGBColorSpace}
        />
      </meshBasicMaterial>
    </mesh>
  );
}

function CaptureRig({
  capture,
  onReady,
}: Pick<CameraProps, "onReady"> & {
  capture: NonNullable<CameraProps["capture"]>;
}) {
  const { viewport, invalidate } = useThree();
  const rig = useRef<THREE.Group>(null);
  const ready = useRef(false);
  const motion = useRef({
    pan: -0.32,
    tilt: 0.18,
    roll: 0.1,
    zoom: 1,
    press: 0,
  });
  useLayoutEffect(() => {
    const s = motion.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ onUpdate: () => invalidate() });
      if (capture === 0) {
        timeline
          .set(s, { pan: 0, tilt: 0, roll: 0 })
          .to(s, { press: 1, zoom: 0.94, tilt: 0.16, duration: 0.07 })
          .to(s, {
            press: 0,
            zoom: 1,
            tilt: 0,
            duration: 0.27,
            ease: "back.out(1.6)",
          });
      } else if (typeof capture === "number") {
        timeline.fromTo(
          s,
          { pan: 0, tilt: 0, zoom: 0.92, roll: capture % 2 ? 0.1 : -0.1 },
          {
            pan: 0,
            tilt: 0,
            roll: 0,
            zoom: 1,
            press: 0,
            duration: 0.32,
            ease: "back.out(1.5)",
          },
        );
      } else {
        const loading = capture === "loading";
        timeline.to(s, {
          pan: loading ? 0.35 : -0.32,
          tilt: 0.18,
          roll: loading ? -0.12 : 0.1,
          zoom: 1,
          press: 0,
          duration: 0.48,
          ease: "power2.out",
        });
      }
    });
    invalidate();
    return () => media.revert();
  }, [capture, invalidate]);
  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const s = motion.current;
    rig.current!.rotation.set(s.tilt, s.pan, s.roll);
    rig.current!.scale.setScalar(
      Math.min(viewport.width / 5.4, viewport.height / 4.35) * s.zoom,
    );
  });
  return (
    <group ref={rig}>
      <CameraBody motion={motion} />
      {typeof capture === "number" && capture > 0 && (
        <LensCounter seconds={capture} />
      )}
    </group>
  );
}

function Model({
  paper,
  photo,
  onReady,
  onFinish,
}: CameraProps & { paper: HTMLCanvasElement }) {
  const rig = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Group>(null);
  const sheet =
    useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null);
  const { viewport, invalidate, gl } = useThree();
  const state = useRef({
    enter: 1,
    feed: photo ? 0 : 0.565,
    exit: 0,
    scroll: 0,
    pan: 0,
    tilt: 0,
    press: 0,
  });
  const ready = useRef(false);
  const ratio = paper.height / paper.width;
  const paperWidth = photo ? Math.min(2.85, 4.6 / ratio) : 1.97;
  const paperHeight = paperWidth * ratio;
  const world = 6.5;
  const scale = Math.min(viewport.width, viewport.height) / world;

  useLayoutEffect(() => {
    const surface = gl.domElement;
    const s = state.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const refresh = () => invalidate();
      if (photo) {
        const print = gsap.timeline({
          onUpdate: refresh,
          onComplete: onFinish,
        });
        print
          .fromTo(
            s,
            { enter: 0 },
            { enter: 1, duration: 1, ease: "power3.out" },
          )
          .to(s, { press: 1, duration: 0.18 }, 1.12)
          .to(s, { press: 0, duration: 0.29 }, 1.31)
          .to(s, { feed: 1, duration: 2.25, ease: "power1.inOut" }, 1.57)
          .to(s, { exit: 1, duration: 1.16, ease: "power2.inOut" }, 3.92);
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo(
        s,
        { enter: 0 },
        { enter: 1, duration: 1, ease: "power3.out", onUpdate: refresh },
      );
      gsap.to(s, {
        scroll: 1,
        feed: 1,
        ease: "none",
        onUpdate: refresh,
        scrollTrigger: {
          trigger: surface,
          start: "center 45%",
          end: "bottom 5%",
          scrub: 0.55,
        },
      });
      const aim = gsap.quickTo(s, "pan", {
        duration: 0.55,
        ease: "power2.out",
        onUpdate: refresh,
      });
      const lift = gsap.quickTo(s, "tilt", {
        duration: 0.55,
        ease: "power2.out",
        onUpdate: refresh,
      });
      const move = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        aim((event.clientX / window.innerWidth - 0.5) * 0.47);
        lift((event.clientY / window.innerHeight - 0.5) * 0.25);
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    });
    return () => media.revert();
  }, [photo, gl, invalidate, onFinish]);

  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const s = state.current;
    const angle = 1 - s.enter;
    const feed = s.feed;
    const lift = photo ? Math.min(1.76, paperHeight * 0.42) * feed : 0;
    const exit = s.exit;
    const camera = rig.current!;
    camera.rotation.set(
      0.19 + s.tilt + angle * 0.24,
      -0.29 + s.pan + angle * 1.55 + s.scroll * 0.62,
      0.105 - angle * 0.28 - s.scroll * 0.22,
    );
    camera.position.set(
      photo ? 0 : -0.26,
      (photo ? 0.04 : 0.87) + lift - angle * 0.52 + s.scroll * 0.6,
      0,
    );
    camera.scale.setScalar((1 - angle * 0.3) * (photo ? 1 - feed * 0.23 : 1));
    shell.current!.position.y = exit * 8;

    // The slot reveals the bottom of the image first. As the print clears
    // the rollers it leaves the camera's local space and faces the viewer.
    const print = sheet.current!;
    print.visible = feed > 0.001;
    const map = print.material.map!;
    map.repeat.y = feed;
    const length = paperHeight * feed;
    const local = new THREE.Vector3(
      0,
      -1.34 - length * 0.49,
      0.95 + length * 0.098,
    );
    local
      .applyEuler(camera.rotation)
      .multiplyScalar(camera.scale.x)
      .add(camera.position);
    print.position.copy(local).lerp(new THREE.Vector3(0, 0, 2.6), exit);
    print.rotation.copy(camera.rotation);
    print.rotation.x -= 0.2;
    print.rotation.x *= 1 - exit;
    print.rotation.y *= 1 - exit;
    print.rotation.z *= 1 - exit;
    const fit = photo ? Math.min(5.92 / paperHeight, 5.92 / paperWidth) : 1;
    const factor = THREE.MathUtils.lerp(camera.scale.x, fit, exit);
    print.scale.set(paperWidth * factor, length * factor, 1);
  });
  return (
    <group scale={scale}>
      <group ref={rig}>
        <group ref={shell}>
          <CameraBody motion={state} />
        </group>
      </group>
      <mesh ref={sheet}>
        <planeGeometry />
        <meshBasicMaterial toneMapped={false}>
          <canvasTexture
            attach="map"
            args={[paper]}
            colorSpace={THREE.SRGBColorSpace}
            anisotropy={4}
          />
        </meshBasicMaterial>
      </mesh>
    </group>
  );
}

export default function CameraScene(props: CameraProps) {
  return (
    <Canvas
      scene={{ environmentIntensity: 0.5 }}
      orthographic
      camera={{ position: [0, 0, 12], zoom: 80, near: 0.1, far: 40 }}
      frameloop="demand"
      dpr={[1, 1.65]}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <Suspense fallback={null}>
        <Lighting />
        {props.capture !== undefined ? (
          <CaptureRig capture={props.capture} onReady={props.onReady} />
        ) : props.photo ? (
          <Model {...props} paper={props.photo} />
        ) : (
          <Demo {...props} />
        )}
      </Suspense>
    </Canvas>
  );
}
