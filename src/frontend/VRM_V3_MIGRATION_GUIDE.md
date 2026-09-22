# VRM v2 to v3 Migration Guide

## 🚨 Critical Breaking Changes

### **1. Import Statement Updates**

#### **Before (VRM v2):**
```typescript
import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
```

#### **After (VRM v3):**
```typescript
import { VRM, VRMLoaderPlugin } from '@pixiv/three-vrm';
// VRMUtils is deprecated and removed in v3
```

### **2. Model Orientation Changes**

#### **Before (VRM v2):**
```typescript
// Manual rotation required
VRMUtils.rotateVRM0(vrm);
vrm.scene.rotation.y = Math.PI; // Face camera
```

#### **After (VRM v3):**
```typescript
// VRM v3 handles orientation automatically
// NO manual rotation needed - model faces camera by default
// Remove these lines:
// VRMUtils.rotateVRM0(vrm);
// vrm.scene.rotation.y = Math.PI;
```

### **3. Expression Manager Changes**

#### **Before (VRM v2):**
```typescript
if (vrm.expressionManager) {
  vrm.expressionManager.setValue('aa', mouthOpenValue);
  vrm.expressionManager.setValue('i', mouthOpenValue * 0.5);
}
```

#### **After (VRM v3):**
```typescript
if (vrm.expressionManager) {
  // VRM v3 uses different method names
  vrm.expressionManager.setValue('aa', mouthOpenValue);
  vrm.expressionManager.setValue('i', mouthOpenValue * 0.5);
  // Note: Method names remain the same, but internal implementation changed
}
```

---

## 🔧 Step-by-Step Migration

### **Step 1: Update VRM Viewer Component**

#### **File**: `vrm-viewer.component.ts`

```typescript
// 1. Remove VRMUtils import
// OLD: import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { VRM, VRMLoaderPlugin } from '@pixiv/three-vrm';

// 2. Remove manual rotation code in initVRMViewer()
private async initVRMViewer() {
  // ... existing code ...
  
  loader.load(this.modelUrl, async (gltf: any) => {
    const vrm = gltf.userData.vrm;
    
    // REMOVE THESE LINES:
    // VRMUtils.rotateVRM0(vrm);
    // vrm.scene.rotation.y = Math.PI;
    
    // VRM v3 handles orientation automatically
    vrm.scene.name = "VRMRoot";
    
    // ... rest of existing code ...
  });
}
```

### **Step 2: Update Model Positioning Logic**

#### **File**: `vrm-viewer.component.ts`

```typescript
// Update calculateOptimalPositioning method
private calculateOptimalPositioning(vrm: VRM, canvas: HTMLCanvasElement) {
  // VRM v3 models are already properly oriented
  // No need for rotation compensation
  
  const box = new THREE.Box3().setFromObject(vrm.scene);
  this.modelBounds = box;
  
  // Calculate center and size
  this.modelCenter = box.getCenter(new THREE.Vector3());
  this.modelSize = box.getSize(new THREE.Vector3());
  
  // VRM v3 models are centered by default
  this.optimalPosition.set(0, -this.modelCenter.y, 0);
  
  // Calculate optimal scale
  const viewportMinDimension = Math.min(canvas.width, canvas.height);
  const maxModelDimension = Math.max(this.modelSize.x, this.modelSize.y, this.modelSize.z);
  const scaleFactor = (viewportMinDimension * 0.6) / maxModelDimension;
  
  this.optimalScale = Math.min(this.BASE_MODEL_SCALE, Math.max(0.9, scaleFactor));
  this.optimalCameraDistance = this.optimalScale * 2.5;
}
```

### **Step 3: Update Camera Positioning**

#### **File**: `vrm-viewer.component.ts`

```typescript
// Update camera setup for VRM v3
private async initVRMViewer() {
  // ... existing code ...
  
  // VRM v3 camera positioning
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 1000);
  
  // Position camera for VRM v3 (already facing forward)
  camera.position.set(0, 1.1, 2.4);
  camera.lookAt(0, 1.0, 0);
  
  // ... rest of existing code ...
}
```

### **Step 4: Test and Validate**

#### **Test Cases:**
1. **Model Loading**: Verify model loads without errors
2. **Orientation**: Check if model faces camera correctly
3. **Expressions**: Test lip sync and facial expressions
4. **Animations**: Verify all animations work properly
5. **Performance**: Check for any performance regressions

---

## 🐛 Common Migration Issues & Solutions

### **Issue 1: Model Appears Backwards**
```typescript
// SOLUTION: VRM v3 handles orientation automatically
// If model still appears backwards, check if you're using an old VRM file
// VRM v3 expects VRM 1.0+ files
```

### **Issue 2: Expressions Not Working**
```typescript
// SOLUTION: Check expression names in VRM v3
console.log('Available expressions:', vrm.expressionManager?.expressionNames);
console.log('Expression presets:', vrm.expressionManager?.presetNames);
```

### **Issue 3: Performance Degradation**
```typescript
// SOLUTION: VRM v3 has different performance characteristics
// Implement performance monitoring:
private monitorPerformance() {
  const fps = this.getCurrentFPS();
  if (fps < 30) {
    console.warn('Low FPS detected, consider reducing quality');
    this.reduceQuality();
  }
}
```

---

## 📊 Migration Checklist

- [ ] Update import statements (remove VRMUtils)
- [ ] Remove manual rotation code
- [ ] Update model positioning logic
- [ ] Test model loading
- [ ] Test expressions and lip sync
- [ ] Test animations
- [ ] Performance validation
- [ ] Update documentation
- [ ] Test on different devices
- [ ] Performance benchmarking

---

## 🚀 Post-Migration Optimizations

### **1. Enable VRM v3 Features**
```typescript
// VRM v3 has new features you can enable
if (vrm.humanoid) {
  // Enable automatic bone constraints
  vrm.humanoid.setup();
  
  // Enable spring bone physics
  if (vrm.springBoneManager) {
    vrm.springBoneManager.reset();
  }
}
```

### **2. Optimize Materials**
```typescript
// VRM v3 has improved material handling
vrm.scene.traverse((object: any) => {
  if (object.material) {
    // Enable material optimizations
    object.material.transparent = false; // Disable if not needed
    object.material.depthWrite = true;
    object.material.depthTest = true;
  }
});
```

### **3. Performance Monitoring**
```typescript
// Add performance monitoring
private performanceMonitor = {
  fps: 0,
  memory: 0,
  drawCalls: 0
};

private updatePerformanceMetrics() {
  this.performanceMonitor.fps = this.getCurrentFPS();
  this.performanceMonitor.memory = this.getMemoryUsage();
  this.performanceMonitor.drawCalls = this.renderer.info.render.calls;
}
```

---

## 📈 Expected Benefits After Migration

1. **Better Performance**: VRM v3 is optimized for modern browsers
2. **Improved Compatibility**: Better support for VRM 1.0+ files
3. **Enhanced Features**: New VRM v3 capabilities
4. **Future-Proof**: Long-term support and updates
5. **Better Documentation**: Comprehensive VRM v3 guides

---

## 🔍 Testing Strategy

### **Unit Tests:**
- Model loading functionality
- Expression management
- Animation playback
- Performance metrics

### **Integration Tests:**
- End-to-end VRM workflow
- Lip sync integration
- Animation service integration

### **Performance Tests:**
- Loading time benchmarks
- FPS monitoring
- Memory usage tracking
- Device compatibility testing 