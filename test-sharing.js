const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

let authToken = '';
let userId = '';
let folderId = '';
let fileId = '';

// Fonction pour ajouter le token d'authentification
const setAuthToken = (token) => {
  authToken = token;
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

async function testLogin() {
  console.log('\n=== Test de connexion ===');
  try {
    const response = await api.post('/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    console.log('✅ Connexion réussie');
    console.log('Token:', response.data.token ? 'Présent' : 'Manquant');
    console.log('User:', response.data.user ? 'Présent' : 'Manquant');
    
    setAuthToken(response.data.token);
    userId = response.data.user._id;
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.response?.data || error.message);
    return false;
  }
}

async function testCreateFolder() {
  console.log('\n=== Test de création de dossier ===');
  try {
    const response = await api.post('/folders', {
      name: 'Test Sharing Folder'
    });
    
    console.log('✅ Dossier créé avec succès');
    console.log('Folder ID:', response.data._id);
    
    folderId = response.data._id;
    return true;
  } catch (error) {
    console.error('❌ Erreur de création de dossier:', error.response?.data || error.message);
    return false;
  }
}

async function testUploadFile() {
  console.log('\n=== Test d\'upload de fichier ===');
  try {
    // Créer un fichier de test simple
    const testFile = Buffer.from('Contenu de test pour le partage');
    const formData = new FormData();
    formData.append('files', testFile, 'test-file.txt');
    formData.append('tags', 'test, sharing');
    formData.append('status', 'courent');
    
    const response = await api.post(`/folders/${folderId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    console.log('✅ Fichier uploadé avec succès');
    console.log('Response:', response.data);
    
    // Récupérer l'ID du fichier depuis le dossier
    const folderResponse = await api.get(`/folders/main/${folderId}/contents`);
    if (folderResponse.data.files && folderResponse.data.files.length > 0) {
      fileId = folderResponse.data.files[0]._id;
      console.log('File ID:', fileId);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Erreur d\'upload:', error.response?.data || error.message);
    return false;
  }
}

async function testGetUsers() {
  console.log('\n=== Test de récupération des utilisateurs ===');
  try {
    const response = await api.get('/folders/users');
    
    console.log('✅ Utilisateurs récupérés avec succès');
    console.log('Nombre d\'utilisateurs:', response.data.length);
    console.log('Utilisateurs:', response.data.map(u => ({ id: u._id, username: u.username, email: u.email })));
    
    return response.data;
  } catch (error) {
    console.error('❌ Erreur de récupération des utilisateurs:', error.response?.data || error.message);
    return [];
  }
}

async function testShareFolder(recipientId) {
  console.log('\n=== Test de partage de dossier ===');
  try {
    const response = await api.post(`/folders/${folderId}/share`, {
      recipientId: recipientId,
      password: 'admin123'
    });
    
    console.log('✅ Dossier partagé avec succès');
    console.log('Response:', response.data);
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de partage de dossier:', error.response?.data || error.message);
    return false;
  }
}

async function testShareFile(recipientId) {
  console.log('\n=== Test de partage de fichier ===');
  try {
    const response = await api.post(`/folders/${folderId}/file/${fileId}/share`, {
      recipientId: recipientId,
      password: 'admin123'
    });
    
    console.log('✅ Fichier partagé avec succès');
    console.log('Response:', response.data);
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de partage de fichier:', error.response?.data || error.message);
    return false;
  }
}

async function testGetSharedFolders() {
  console.log('\n=== Test de récupération des dossiers partagés ===');
  try {
    const response = await api.get('/folders/shared/accepted');
    
    console.log('✅ Dossiers partagés récupérés avec succès');
    console.log('Nombre de dossiers partagés:', response.data.length);
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de récupération des dossiers partagés:', error.response?.data || error.message);
    return false;
  }
}

async function testGetSharedFiles() {
  console.log('\n=== Test de récupération des fichiers partagés ===');
  try {
    const response = await api.get('/folders/shared/files');
    
    console.log('✅ Fichiers partagés récupérés avec succès');
    console.log('Nombre de fichiers partagés:', response.data.length);
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de récupération des fichiers partagés:', error.response?.data || error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Démarrage des tests de partage...');
  
  // Test de connexion
  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    console.error('❌ Impossible de continuer sans connexion');
    return;
  }
  
  // Test de création de dossier
  const folderSuccess = await testCreateFolder();
  if (!folderSuccess) {
    console.error('❌ Impossible de continuer sans dossier');
    return;
  }
  
  // Test d'upload de fichier
  const uploadSuccess = await testUploadFile();
  if (!uploadSuccess) {
    console.error('❌ Impossible de continuer sans fichier');
    return;
  }
  
  // Test de récupération des utilisateurs
  const users = await testGetUsers();
  if (users.length === 0) {
    console.error('❌ Aucun utilisateur disponible pour le test de partage');
    return;
  }
  
  // Utiliser le premier utilisateur différent de l'admin pour le test
  const recipientUser = users.find(u => u._id !== userId) || users[0];
  console.log(`Utilisateur sélectionné pour le partage: ${recipientUser.username} (${recipientUser._id})`);
  
  // Test de partage de dossier
  await testShareFolder(recipientUser._id);
  
  // Test de partage de fichier
  await testShareFile(recipientUser._id);
  
  // Test de récupération des dossiers partagés
  await testGetSharedFolders();
  
  // Test de récupération des fichiers partagés
  await testGetSharedFiles();
  
  console.log('\n🎉 Tests de partage terminés !');
}

runTests().catch(console.error); 