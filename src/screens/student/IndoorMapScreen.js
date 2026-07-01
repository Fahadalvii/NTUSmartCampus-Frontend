import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, SafeAreaView, StatusBar, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

const DESTINATIONS = [
  { id: 'lab1', name: 'Lab 1' },
  { id: 'lab2', name: 'Lab 2' },
  { id: 'lab3', name: 'Lab 3' },
  { id: 'video_conf', name: 'Video Conference Room' },
  { id: 'lab4', name: 'Lab 4' },
  { id: 'lab5', name: 'Lab 5' },
  { id: 'ai_hod', name: 'AI/FYP Lab & HOD Office' }
];

const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    body { margin: 0; padding: 0; overflow: hidden; background-color: #0F172A; }
    canvas { display: block; }
    .room-label {
      color: #fff;
      font-family: sans-serif;
      font-size: 10px;
      font-weight: bold;
      background: rgba(15, 23, 42, 0.8);
      padding: 4px 8px;
      border: 1px solid #334155;
      border-radius: 4px;
      pointer-events: none;
      letter-spacing: 1px;
    }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/renderers/CSS2DRenderer.js"></script>
</head>
<body>
<script>
  let scene, camera, renderer, labelRenderer, controls, pathLine;
  
  const nodes = {
    entrance: { x: 0, y: 0, z: 12, name: 'Entrance / Main Gate' },
    gf_intersect: { x: 0, y: 0, z: 6, name: 'Main Corridor' },
    lab1: { x: -5, y: 0, z: 6, name: 'Lab 1', room: true },
    lab3: { x: 5, y: 0, z: 6, name: 'Lab 3', room: true },
    lab2: { x: -2, y: 0, z: 1, name: 'Lab 2 / Reception', room: true },
    gf_stairs: { x: 0, y: 0, z: 0, name: 'Ground Floor Stairs' },
    ff_stairs: { x: 0, y: 5, z: 0, name: 'First Floor Stairs' },
    ff_intersect: { x: 0, y: 5, z: 4, name: 'First Floor Corridor' },
    video_conf: { x: -4, y: 5, z: 4, name: 'Video Conference Room', room: true },
    lab4: { x: 4, y: 5, z: 4, name: 'Lab 4', room: true },
    ff_end: { x: 0, y: 5, z: 8, name: 'Corridor End' },
    lab5: { x: -5, y: 5, z: 8, name: 'Lab 5', room: true },
    ai_hod: { x: 5, y: 5, z: 8, name: 'AI Lab & HOD Office', room: true }
  };

  const edges = {
    entrance: ['gf_intersect'],
    gf_intersect: ['entrance', 'lab1', 'lab3', 'gf_stairs'],
    lab1: ['gf_intersect'],
    lab3: ['gf_intersect'],
    gf_stairs: ['gf_intersect', 'lab2', 'ff_stairs'],
    lab2: ['gf_stairs'],
    ff_stairs: ['gf_stairs', 'ff_intersect'],
    ff_intersect: ['ff_stairs', 'video_conf', 'lab4', 'ff_end'],
    video_conf: ['ff_intersect'],
    lab4: ['ff_intersect'],
    ff_end: ['ff_intersect', 'lab5', 'ai_hod'],
    lab5: ['ff_end'],
    ai_hod: ['ff_end']
  };

  function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#0F172A');
    scene.fog = new THREE.FogExp2('#0F172A', 0.03);

    // Camera matching prompt request: start near Entrance
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, 20); // Orbit perspective looking at the entrance
    camera.lookAt(0, 0, 6);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    
    labelRenderer = new THREE.CSS2DRenderer();
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.pointerEvents = 'none';
    document.body.appendChild(labelRenderer.domElement);

    // Add OrbitControls to the labelRenderer domElement so interactions pass through correctly
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // don't go below ground

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    
    // Grids
    const gridHelperGF = new THREE.GridHelper(30, 30, '#1E293B', '#1E293B');
    scene.add(gridHelperGF);
    
    const gridHelperFF = new THREE.GridHelper(30, 30, '#1E293B', '#1E293B');
    gridHelperFF.position.y = 5;
    scene.add(gridHelperFF);

    // Build Rooms
    buildRooms();

    window.addEventListener('resize', onWindowResize);
    
    // Tell React Native we are ready
    if(window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'READY' }));
    }

    animate();
  }

  function createRoom(x, y, z, width, height, depth, colorHex) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const edgesGeo = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(edgesGeo, new THREE.LineBasicMaterial({ color: colorHex }));
    line.position.set(x, y + height/2, z);
    scene.add(line);

    const material = new THREE.MeshStandardMaterial({ 
      color: colorHex, 
      transparent: true, 
      opacity: 0.5, 
      metalness: 0.6, 
      roughness: 0.2 
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y + height/2, z);
    scene.add(mesh);
  }
  
  function createLabel(text, x, y, z) {
    const div = document.createElement('div');
    div.className = 'room-label';
    div.textContent = text;
    const label = new THREE.CSS2DObject(div);
    label.position.set(x, y, z);
    scene.add(label);
  }

  function buildRooms() {
    const gfColor = '#00E5FF';
    const ffColor = '#A855F7';
    
    // GF Labs
    createRoom(-5, 0, 6, 4, 3, 4, gfColor); // Lab 1
    createRoom(5, 0, 6, 4, 3, 4, gfColor); // Lab 3
    createRoom(-2, 0, 1, 3, 3, 3, gfColor); // Lab 2
    
    // FF Spaces
    createRoom(-4, 5, 4, 4, 3, 4, ffColor); // Video Conf
    createRoom(4, 5, 4, 4, 3, 4, ffColor); // Lab 4
    createRoom(-5, 5, 8, 4, 3, 4, ffColor); // Lab 5
    createRoom(5, 5, 8, 4, 3, 4, ffColor); // AI/HOD
    
    // Labels
    createLabel('LAB 1', -5, 3.5, 6);
    createLabel('LAB 3', 5, 3.5, 6);
    createLabel('VIDEO CONF. ROOM', -4, 8.5, 4);
    createLabel('AI / FYP LAB', 5, 8.5, 8);
    
    // Visual Staircase
    const steps = 5;
    const stepHeight = 5 / steps;
    const stepDepth = 2 / steps; // shift by 2 along z
    for (let i = 0; i < steps; i++) {
       const sy = i * stepHeight;
       const sz = 1 - (i * stepDepth); 
       const geo = new THREE.BoxGeometry(2, stepHeight, stepDepth);
       const mat = new THREE.MeshStandardMaterial({ 
         color: '#F59E0B', 
         transparent: true, 
         opacity: 0.8, 
         metalness: 0.3, 
         roughness: 0.4 
       });
       const mesh = new THREE.Mesh(geo, mat);
       mesh.position.set(0, sy + stepHeight/2, sz);
       scene.add(mesh);
       
       const edgeGeo = new THREE.EdgesGeometry(geo);
       const line = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: '#FCD34D' }));
       line.position.set(0, sy + stepHeight/2, sz);
       scene.add(line);
    }
  }

  function findPath(start, end) {
    let queue = [[start]];
    let visited = new Set();
    
    while(queue.length > 0) {
      let path = queue.shift();
      let node = path[path.length - 1];
      
      if (node === end) return path;
      
      if (!visited.has(node)) {
        visited.add(node);
        let neighbors = edges[node] || [];
        for(let n of neighbors) {
          queue.push([...path, n]);
        }
      }
    }
    return [];
  }

  function getInstructions(path) {
    const instructions = [];
    instructions.push('Start at Entrance');
    
    for (let i = 1; i < path.length; i++) {
      const nodeName = nodes[path[i]].name;
      if (path[i] === 'gf_intersect') instructions.push('Walk straight down Main Corridor');
      else if (path[i] === 'gf_stairs') instructions.push('Head towards the Central Stairs Block');
      else if (path[i] === 'ff_stairs') instructions.push('Take the stairs to the First Floor');
      else if (path[i] === 'ff_intersect') instructions.push('Enter the First Floor Corridor');
      else if (path[i] === 'ff_end') instructions.push('Walk further down the corridor');
      else instructions.push('Arrive at ' + nodeName);
    }
    return instructions;
  }

  function routeTo(destinationId) {
    const path = findPath('entrance', destinationId);
    
    if (pathLine) scene.remove(pathLine);
    
    if (path.length > 0) {
      const points = [];
      path.forEach(nodeId => {
        const n = nodes[nodeId];
        points.push(new THREE.Vector3(n.x, n.y + 0.1, n.z)); 
      });
      
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0x39FF14, linewidth: 4 });
      pathLine = new THREE.Line(geometry, material);
      scene.add(pathLine);
      
      if(window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'INSTRUCTIONS',
          steps: getInstructions(path)
        }));
      }
    }
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  }

  document.addEventListener('message', function(event) {
    const data = JSON.parse(event.data);
    if (data.type === 'ROUTE_TO') {
      routeTo(data.destination);
    }
  });
  
  window.addEventListener('message', function(event) {
    const data = JSON.parse(event.data);
    if (data.type === 'ROUTE_TO') {
      routeTo(data.destination);
    }
  });

  init();
</script>
</body>
</html>
`;

const IndoorMapScreen = ({ navigation, route }) => {
  const webViewRef = useRef(null);
  const [selectedDest, setSelectedDest] = useState(null);
  const [instructions, setInstructions] = useState([]);
  const [isWebViewReady, setIsWebViewReady] = useState(false);

  // If we arrived from CampusMap and passed a targetRoom
  const { targetRoom } = route.params || {};

  useEffect(() => {
    if (isWebViewReady && targetRoom) {
      handleSelectDest(targetRoom);
    }
  }, [isWebViewReady, targetRoom]);

  const handleSelectDest = (id) => {
    setSelectedDest(id);
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'ROUTE_TO', destination: id }));
    }
  };

  const onMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'READY') {
        setIsWebViewReady(true);
      } else if (data.type === 'INSTRUCTIONS') {
        setInstructions(data.steps);
      }
    } catch (error) {
      console.warn('Error parsing webview message', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      {/* HUD Header */}
      <SafeAreaView style={styles.hudHeader}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.exitBtn}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.exitBtnText}>Exit Layout</Text>
          </TouchableOpacity>
          <View style={styles.headerTitleBox}>
            <Feather name="cpu" size={16} color="#00E5FF" />
            <Text style={styles.headerTitle}>IT Centre Blueprint</Text>
          </View>
        </View>

        {/* Destination Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>Select Destination:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            {DESTINATIONS.map((dest) => (
              <TouchableOpacity
                key={dest.id}
                style={[styles.chip, selectedDest === dest.id && styles.chipActive]}
                onPress={() => handleSelectDest(dest.id)}
              >
                <Text style={[styles.chipText, selectedDest === dest.id && styles.chipTextActive]}>
                  {dest.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* 3D Webview Environment */}
      <View style={styles.webviewContainer}>
        <WebView
          ref={webViewRef}
          source={{ html: htmlTemplate }}
          style={styles.webview}
          onMessage={onMessage}
          bounces={false}
          scrollEnabled={false}
          javaScriptEnabled={true}
        />
        {!isWebViewReady && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#00E5FF" />
            <Text style={styles.loadingText}>Initializing Blueprint...</Text>
          </View>
        )}
      </View>

      {/* HUD Logs Console */}
      <View style={styles.hudLogs}>
        <View style={styles.logsHeader}>
          <Feather name="terminal" size={14} color="#00E5FF" />
          <Text style={styles.logsTitle}>ROUTING LOGS</Text>
        </View>
        <ScrollView style={styles.logsScroll} nestedScrollEnabled>
          {instructions.length > 0 ? (
            instructions.map((step, index) => (
              <View key={index} style={styles.logStep}>
                <Text style={styles.logStepNum}>[{index + 1}]</Text>
                <Text style={styles.logStepText}>{step}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.logPlaceholder}>Awaiting destination selection...</Text>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  
  hudHeader: {
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingTop: Platform.OS === 'android' ? 30 : 10,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  exitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  exitBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    marginLeft: 8,
    textTransform: 'uppercase',
  },
  
  selectorContainer: {
    paddingBottom: 16,
  },
  selectorLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 10,
  },
  chip: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipActive: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderColor: '#00E5FF',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#00E5FF',
    fontWeight: '700',
  },

  webviewContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00E5FF',
    marginTop: 12,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },

  hudLogs: {
    height: 140,
    backgroundColor: '#020617',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    padding: 12,
  },
  logsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logsTitle: {
    color: '#00E5FF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginLeft: 6,
  },
  logsScroll: {
    flex: 1,
  },
  logStep: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  logStepNum: {
    color: '#64748B',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginRight: 8,
  },
  logStepText: {
    color: '#E2E8F0',
    fontSize: 13,
    flex: 1,
  },
  logPlaceholder: {
    color: '#475569',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  }
});

export default IndoorMapScreen;
