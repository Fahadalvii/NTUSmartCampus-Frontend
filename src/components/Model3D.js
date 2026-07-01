import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei/native';
import * as THREE from 'three';

export default function Model3D({ url, onRoomSelect, selectedRoomId }) {
  // useGLTF loads the model and caches it
  const { scene, materials } = useGLTF(url);

  // We clone the scene so we don't mutate the cached version permanently across remounts
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    
    // EXGL Workaround: Synchronously disable transmission (realistic glass) BEFORE the first render
    // renderTransmissionPass creates a multisampled FBO which crashes expo-gl on Android instantly
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(mat => {
          if (mat.transmission !== undefined && mat.transmission > 0) {
            mat.transmission = 0;
            mat.opacity = 0.4; // Fallback to simple transparency
            mat.transparent = true;
            mat.needsUpdate = true;
          }
        });
      }
    });

    return clone;
  }, [scene]);

  // We need to clone materials for room meshes so we can highlight them individually
  // without affecting other objects that might share the same base material
  const originalColors = useMemo(() => new Map(), []);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (child.isMesh) {
        // If it's a room mesh (starts with GF_ or FF_), make sure it has a unique material instance
        if (child.name.startsWith('GF_') || child.name.startsWith('FF_')) {
          if (!originalColors.has(child.name)) {
            // Clone the material to make it unique
            child.material = child.material.clone();
            // Store the original color
            if (child.material.color) {
              originalColors.set(child.name, child.material.color.clone());
            } else {
              originalColors.set(child.name, new THREE.Color(0xffffff));
            }
          }

          // Apply highlight if selected, otherwise revert to original
          if (selectedRoomId === child.name) {
            // Highlight color (e.g., bright red/orange)
            child.material.color.setHex(0xdc2626); 
            // Optional: make it slightly emissive to stand out more
            if (child.material.emissive) {
               child.material.emissive.setHex(0x550000);
            }
          } else {
            // Revert to original color
            const originalColor = originalColors.get(child.name);
            child.material.color.copy(originalColor);
            if (child.material.emissive) {
               child.material.emissive.setHex(0x000000);
            }
          }
        }
      }
    });
  }, [clonedScene, selectedRoomId, originalColors]);

  const handleClick = (e) => {
    // Prevent event from bubbling through to meshes behind it
    e.stopPropagation();
    
    const nodeName = e.object.name;
    
    // Check if the tapped object is a room (GF_... or FF_...)
    if (nodeName.startsWith('GF_') || nodeName.startsWith('FF_')) {
      if (onRoomSelect) {
        onRoomSelect(nodeName);
      }
    }
  };

  return (
    <primitive 
      object={clonedScene} 
      onClick={handleClick}
    />
  );
}
