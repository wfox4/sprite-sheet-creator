window.addEventListener('sceneReady', () => {
    let selectedTextureFiles = [];

    function getCurrentMeshes() {
        if (window.currentCharacterMeshes && window.currentCharacterMeshes.length) {
            return window.currentCharacterMeshes;
        }
        if (!window.scene) return [];
        return window.scene.meshes.filter(mesh => mesh !== window.scene.ground && mesh.getTotalVertices() > 0);
    }

    function createFallbackMaterial(name, scene) {
        const material = new BABYLON.StandardMaterial(name, scene);
        material.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);
        return material;
    }

    function ensureMaterials(meshes) {
        const scene = window.scene;
        let created = 0;
        meshes.forEach(mesh => {
            if (!mesh.material) {
                mesh.material = createFallbackMaterial(`fallback_${mesh.name}`, scene);
                created++;
            } else if (mesh.material.subMaterials) {
                mesh.material.subMaterials = mesh.material.subMaterials.map((material, index) => {
                    if (material) return material;
                    created++;
                    return createFallbackMaterial(`fallback_${mesh.name}_${index}`, scene);
                });
            }
        });
        return created;
    }

    function getMaterials(mesh) {
        return mesh.material.subMaterials ? mesh.material.subMaterials : [mesh.material];
    }

    function setTexture(material, role, texture) {
        if (!texture) return;
        const isPbr = typeof BABYLON.PBRMaterial !== 'undefined' && material instanceof BABYLON.PBRMaterial;

        if (role === 'base') {
            if (isPbr) {
                material.albedoTexture = texture;
                material.albedoColor = BABYLON.Color3.White();
            } else {
                material.diffuseTexture = texture;
                material.diffuseColor = BABYLON.Color3.White();
            }
        } else if (role === 'normal') {
            material.bumpTexture = texture;
            texture.gammaSpace = false;
        } else if (role === 'metallic' && isPbr) {
            material.metallicTexture = texture;
            texture.gammaSpace = false;
        } else if (role === 'occlusion') {
            material.ambientTexture = texture;
            texture.gammaSpace = false;
        } else if (role === 'alpha') {
            material.opacityTexture = texture;
            material.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
        } else if (role === 'emissive') {
            material.emissiveTexture = texture;
        }
    }

    function applySelectedTextures() {
        const scene = window.scene;
        const meshes = getCurrentMeshes();
        if (!scene || !meshes.length || !selectedTextureFiles.length) return 0;

        ensureMaterials(meshes);
        const materials = [];
        meshes.forEach(mesh => getMaterials(mesh).forEach(material => materials.push(material)));
        if (!materials.length) return 0;

        const files = selectedTextureFiles;
        const baseFile = files.find(file => /basecolor|base_color|albedo|diffuse/i.test(file.name)) || files[0];
        const normalFile = files.find(file => /normal/i.test(file.name));
        const metallicFile = files.find(file => /metallic|smoothness|roughness/i.test(file.name));
        const occlusionFile = files.find(file => /occlusion|(^|_)ao($|[_\.])/i.test(file.name));
        const alphaFile = files.find(file => /alpha|opacity|transparency/i.test(file.name));
        const emissiveFile = files.find(file => /emissive/i.test(file.name));
        const newUrls = [];

        function makeTexture(file, dataTexture = false) {
            if (!file) return null;
            const url = URL.createObjectURL(file);
            newUrls.push(url);
            const texture = new BABYLON.Texture(url, scene);
            if (dataTexture) texture.gammaSpace = false;
            return texture;
        }

        const textures = {
            base: makeTexture(baseFile),
            normal: makeTexture(normalFile, true),
            metallic: makeTexture(metallicFile, true),
            occlusion: makeTexture(occlusionFile, true),
            alpha: makeTexture(alphaFile),
            emissive: makeTexture(emissiveFile)
        };

        materials.forEach(material => {
            Object.keys(textures).forEach(role => setTexture(material, role, textures[role]));
        });

        if (window.characterTextureUrls) {
            window.characterTextureUrls.forEach(url => URL.revokeObjectURL(url));
        }
        window.characterTextureUrls = newUrls;
        return materials.length;
    }

    document.getElementById('characterUpload').addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const statusMessage = document.getElementById('statusMessage');
        statusMessage.textContent = 'Loading character...';

        try {
            const scene = window.scene;
            if (!scene) throw new Error('Scene not initialized');

            const extension = file.name.split('.').pop().toLowerCase();
            if (extension !== 'glb' && extension !== 'fbx') {
                throw new Error('Please choose a .glb or .fbx file');
            }

            const arrayBuffer = await file.arrayBuffer();
            const mimeType = extension === 'glb' ? 'model/gltf-binary' : 'application/octet-stream';
            const blob = new Blob([arrayBuffer], { type: mimeType });
            const blobUrl = URL.createObjectURL(blob);

            BABYLON.SceneLoader.LoadAssetContainer("", blobUrl, scene, function (container) {
                try {
                    window.replaceCharacter(container);
                    const meshes = getCurrentMeshes();
                    const fallbackCount = ensureMaterials(meshes);
                    const textureCount = applySelectedTextures();
                    statusMessage.textContent = textureCount > 0
                        ? 'Character and textures loaded successfully!'
                        : fallbackCount > 0
                            ? 'Character loaded with fallback material. Import textures if needed.'
                            : 'Character loaded successfully!';
                } catch (error) {
                    statusMessage.textContent = 'Error loading character: ' + (error.message || error);
                } finally {
                    URL.revokeObjectURL(blobUrl);
                }
            }, null, function (_scene, message, exception) {
                const error = exception || message;
                statusMessage.textContent = 'Error loading character: ' + (error && error.message ? error.message : error);
                URL.revokeObjectURL(blobUrl);
            }, '.' + extension, file.name);

        } catch (error) {
            statusMessage.textContent = 'Error: ' + error.message;
        }
    });

    document.getElementById('textureUpload').addEventListener('change', (event) => {
        const files = Array.from(event.target.files || []);
        if (!files.length) return;

        selectedTextureFiles = files;
        const statusMessage = document.getElementById('statusMessage');
        const meshes = getCurrentMeshes();
        if (!meshes.length) {
            statusMessage.textContent = 'Textures selected. They will be applied when a model is imported.';
            return;
        }

        ensureMaterials(meshes);
        const updated = applySelectedTextures();
        statusMessage.textContent = updated > 0
            ? `Applied textures to ${updated} material(s).`
            : 'No compatible materials found for the selected textures.';
    });
});
