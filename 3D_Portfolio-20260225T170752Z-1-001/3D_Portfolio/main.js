import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const canvas = document.getElementById("experience-canvas");
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
};

let character ={
    instance: null,
    moveDistance: 3,
    jumpHeight: 1,
    isMoving: false,
    moveDuration: 0.2,
};

const renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true});
renderer.setSize(sizes.width, sizes.height );
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.enabled = true; 
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
/* 
Types of mapping: 
THREE.noToneMapping;
THREE.LinearToneMapping;
THREE.ReinhardToneMapping;
THREE.CineonToneMapping;
THREE.ACESFilmicToneMapping;
THREE.AgXToneMapping;
THREE.NeutralToneMapping;
THREE.CustomToneMapping;

*/


const modalContent = {
    "Cube":{
title: "Project One",
content: "this is project one. hello world",
link: "www.google.com",
    },
    "Cube001":{
title: "Project Two",
content: "this is project two. hello world",
link: "www.google.com",
    },
    "Cube002":{
title: "Project Three",
content: "this is project three. hello world",
link: "www.google.com",
    },
}

const modal = document.querySelector(".modal");
const modalTitle = document.querySelector(".modal-title");
const modalProjectDescription = document.querySelector(".modal-project-description");
const modalExitButton = document.querySelector(".modal-exit-button");
const modalVisitProjectButton = document.querySelector(".modal-project-visit-button");


function showModal(id){
    const content = modalContent[id];
    if(content){
        modalTitle.textContent = content.title;
        modalProjectDescription.textContent = content.content;
       modal.classList.toggle("hidden");
    }
    if(content.link){
        modalVisitProjectButton.href= content.link;
        modalVisitProjectButton.classList.remove('hidden');
    }else{
        modalVisitProjectButton.classList.add("hidden");
    }
}

function hideModal(){
    modal.classList.toggle("hidden");
}

/*
const camera = new THREE.PerspectiveCamera(
    75, 
    sizes.width / sizes.height, 
    0.1, 
    1000 
);
*/

const aspect = sizes.width / sizes.height;

const camera = new THREE.OrthographicCamera( 
    -aspect *50, 
    aspect *50,
    50,
    -50,
     1, 
    1000
 );



camera.position.x = -14;
camera.position.y = 41;
camera.position.z = -70;

const controls = new OrbitControls( camera, canvas);

controls.update();

/*
const geometry = new THREE.BoxGeometry( 1, 1, 1 );
const material = new THREE.MeshBasicMaterial( { color: 0x00ff00 } );
const cube = new THREE.Mesh( geometry, material );
scene.add( cube );
*/



document.body.appendChild( renderer.domElement );

let intersectObject = "";
const intersectObjects = [];
const intersectObjectsNames =[
    "Cube",
    "Cube001",
    "Cube002",
    
];

const loader = new GLTFLoader();

loader.load(
    "./Practice3D_FINAL.glb",
    function (glb){
        
        glb.scene.traverse((child) => {
            if(intersectObjectsNames.includes(child.name)){
                intersectObjects.push(child);
            }

            if(child.isMesh){
                child.castShadow = true;
                child.receiveShadow = true;
            }

            if(child.name==="Character"){
                character.instance = child;

            }
            //console.log(child)
        });
       
        scene.add(glb.scene);

    },
    undefined,
    function(error){
        console.error(error);
    }
);

const sun = new THREE.DirectionalLight( 0xFFFFFF );
sun.castShadow = true;
sun.position.set(20,50,0);
//sun.shadow.mapSize.width = 4096;
//sun.shadow.mapSize.height = 4096;
sun.shadow.camera.left= -80;
sun.shadow.camera.right= 80;
sun.shadow.camera.top= 80;
sun.shadow.camera.bottom= -80;
sun.shadow.normalBias = 1.5;
scene.add( sun );


const shadowHelper = new THREE.CameraHelper( sun.shadow.camera );
scene.add( shadowHelper );
console.log(sun.shadow);
/*
const helper = new THREE.DirectionalLightHelper( light, 3 );
scene.add( helper );
*/
const light = new THREE.AmbientLight( 0x404040, 3 ); // soft white light
scene.add( light );


function onResize(){
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    const aspect = sizes.width / sizes.height;
    camera.left=-aspect *50;
    camera.right=aspect *50;
    camera.top=50;
    camera.bottom=-50;

  
    camera.updateProjectionMatrix();
    renderer.setSize( sizes.width,sizes.height );
   renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
   /* console.log("resizing");*/
}

function onClick(){
    console.log(intersectObject)
    if(intersectObject !== ""){
        showModal(intersectObject) ;
    }
    
}

function onPointerMove(event){
    pointer.x = (event.clientX/window.innerWidth)*2-1;
    pointer.y = -(event.clientY/window.innerHeight)*2+1;
}

function moveCharacter(targetPosition, targetRotation){
    character.isMoving = true;
    const t1 = gsap.timeline({
        onComplete: () =>{
            character.isMoving = false
        },
    });

    t1.to(character.instance.position,{
        x: targetPosition.x,
        z: targetPosition.z,
        duration: character.moveDuration,
    });

     t1.to(character.instance.rotation,{
        y: targetRotation,
        duration: character.moveDuration,
    },
    0
);

    t1.to(character.instance.position,{
        y: character.instance.position.y + character.jumpHeight,
        duration: character.moveDuration/2,
        yoyo: true,
        repeat : 1,
    },
    0
);
}

function onKeyDown(event){
    if(character.isMoving) return;
    const targetPosition = new THREE.Vector3().copy(character.instance.position);
    let targetRotation = 0;
    console.log(event);
  
    switch(event.key.toLowerCase()){
        case "w":
        case "arrowup":
            targetPosition.z += character.moveDistance;
            targetRotation = 0;
            break;
        case "s":
        case "arrowdown":
            targetPosition.z -= character.moveDistance;
            targetRotation = Math.PI
            break;
        case "a":
        case "arrowleft":
            targetPosition.x += character.moveDistance;
            targetRotation = Math.PI/2
            break;
        case "d":
        case "arrowright":
            targetPosition.x -= character.moveDistance;
            targetRotation = -Math.PI/2
        break;
        default:
            return;
           
    }
     moveCharacter(targetPosition,targetRotation);
}

modalExitButton.addEventListener("click",hideModal);
window.addEventListener("resize", onResize);
window.addEventListener("click", onClick);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("keydown", onKeyDown);


function animate() {
    /*
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
    */
   // camera.position.z += 0.1;
  // console.log(camera.position);

  raycaster.setFromCamera(pointer, camera);

  //const intersects = raycaster.intersectObjects(scene.children);
   const intersects = raycaster.intersectObjects(intersectObjects);

   if(intersects.length > 0){
    document.body.style.cursor = "pointer";
   }else{
    document.body.style.cursor = "default";
    intersectObject = "";
   }
  
  for (let i=0; i<intersects.length; i++){
    //intersects[i].object.material.color.set(0xff0000);
   // console.log(intersects[0].object.parent.name);
    //console.log(intersects);
    intersectObject = intersects[0].object.parent.name;
  }

  renderer.render( scene, camera );
}
renderer.setAnimationLoop( animate );

