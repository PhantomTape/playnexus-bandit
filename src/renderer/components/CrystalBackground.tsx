import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function FloatingParticles() {
  const ref = useRef<THREE.Points>(null);
  
  const particles = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 50;
      positions[i3 + 1] = (Math.random() - 0.5) * 50;
      positions[i3 + 2] = (Math.random() - 0.5) * 50;
      
      const color = new THREE.Color();
      const hue = Math.random() > 0.5 ? 0.5 : 0.75;
      color.setHSL(hue, 1, 0.6);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }
    
    return { positions, colors };
  }, []);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.05;
      ref.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });
  
  return (
    <Points ref={ref} positions={particles.positions} colors={particles.colors} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#00f0ff"
        size={0.1}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function MorphingGeometry() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime;
      meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.5;
      meshRef.current.rotation.y = time * 0.3;
      meshRef.current.scale.setScalar(1 + Math.sin(time * 0.5) * 0.2);
    }
  });
  
  return (
    <mesh ref={meshRef} position={[0, 0, -10]}>
      <icosahedronGeometry args={[3, 1]} />
      <meshStandardMaterial
        color="#00f0ff"
        emissive="#8a2be2"
        emissiveIntensity={0.5}
        wireframe
        transparent
        opacity={0.3}
      />
    </mesh>
  );
}

export const CrystalBackground: React.FC = () => {
  return (
    <div className="liquid-crystal-bg">
      <div className="prism-layer"></div>
      <div className="crystal-grid"></div>
      <div className="scanlines"></div>
      <div className="liquid-portal" style={{ top: '20%', left: '10%' }}></div>
      <div className="liquid-portal" style={{ bottom: '20%', right: '10%', animationDelay: '3s' }}></div>
      
      {/* Floating Code Fragments */}
      <div className="code-fragment" style={{ top: '15%', left: '5%', animationDelay: '0s' }}>
        def scan():
      </div>
      <div className="code-fragment" style={{ top: '35%', right: '8%', animationDelay: '2s' }}>
        security_issue()
      </div>
      <div className="code-fragment" style={{ bottom: '25%', left: '12%', animationDelay: '4s' }}>
        bandit.check()
      </div>
      <div className="code-fragment" style={{ bottom: '45%', right: '15%', animationDelay: '6s' }}>
        vulnerability = True
      </div>
      
      <Canvas
        camera={{ position: [0, 0, 15], fov: 75 }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#00f0ff" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8a2be2" />
        <FloatingParticles />
        <MorphingGeometry />
      </Canvas>
    </div>
  );
};

