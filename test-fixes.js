const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Configuration axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Variables globales
let authToken = '';
let userId = '';
let mainFolderId = '';
let subfolderId = '';

// Fonction pour ajouter le token d'authentification
const setAuthToken = (token) => {
  authToken = token;
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

// Test 1: Connexion utilisateur
async function testLogin() {
  console.log('\n=== Test 1: Connexion utilisateur ===');
  try {
    const response = await api.post('/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('✅ Connexion réussie');
    console.log('Token:', response.data.token ? 'Présent' : 'Manquant');
    console.log('User:', response.data.user ? 'Présent' : 'Manquant');
    
    setAuthToken(response.data.token);
    userId = response.data.user._id;
    
    return true;
  } catch (error) {
    console.log('❌ Erreur de connexion:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 2: Création d'un dossier principal
async function testCreateMainFolder() {
  console.log('\n=== Test 2: Création d\'un dossier principal ===');
  try {
    const response = await api.post('/folders', {
      name: 'Test Main Folder'
    });
    
    console.log('✅ Dossier principal créé');
    console.log('ID:', response.data._id);
    mainFolderId = response.data._id;
    
    return true;
  } catch (error) {
    console.log('❌ Erreur création dossier principal:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 3: Création d'un sous-dossier
async function testCreateSubfolder() {
  console.log('\n=== Test 3: Création d\'un sous-dossier ===');
  try {
    const response = await api.post(`/folders/${mainFolderId}/subfolder`, {
      name: 'Test Subfolder'
    });
    
    console.log('✅ Sous-dossier créé');
    console.log('ID:', response.data.folder._id);
    subfolderId = response.data.folder._id;
    
    return true;
  } catch (error) {
    console.log('❌ Erreur création sous-dossier:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 4: Vérification du contenu du dossier principal
async function testGetMainFolderContents() {
  console.log('\n=== Test 4: Vérification du contenu du dossier principal ===');
  try {
    const response = await api.get(`/folders/main/${mainFolderId}/contents`);
    
    console.log('✅ Contenu du dossier récupéré');
    console.log('Nom du dossier:', response.data.name);
    console.log('Sous-dossiers:', response.data.subfolders?.length || 0);
    console.log('Fichiers:', response.data.files?.length || 0);
    
    if (response.data.subfolders && response.data.subfolders.length > 0) {
      console.log('✅ Sous-dossier trouvé dans la réponse');
      console.log('Nom du sous-dossier:', response.data.subfolders[0].name);
    } else {
      console.log('❌ Aucun sous-dossier trouvé dans la réponse');
    }
    
    return true;
  } catch (error) {
    console.log('❌ Erreur récupération contenu:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 5: Upload de fichier avec tags et status
async function testUploadFileWithMetadata() {
  console.log('\n=== Test 5: Upload de fichier avec tags et status ===');
  try {
    // Créer un fichier de test
    const testFile = Buffer.from('Contenu de test pour le fichier');
    
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('files', testFile, {
      filename: 'test.txt',
      contentType: 'text/plain'
    });
    formData.append('tags', 'important, test, projet');
    formData.append('status', 'stable');
    
    const response = await api.post(`/folders/${subfolderId}/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Content-Type': 'multipart/form-data'
      }
    });
    
    console.log('✅ Fichier uploadé avec métadonnées');
    console.log('Message:', response.data.message);
    console.log('Fichiers ajoutés:', response.data.fichiers);
    
    return true;
  } catch (error) {
    console.log('❌ Erreur upload fichier:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 6: Vérification du contenu du sous-dossier avec métadonnées
async function testGetSubfolderContents() {
  console.log('\n=== Test 6: Vérification du contenu du sous-dossier ===');
  try {
    const response = await api.get(`/folders/main/${subfolderId}/contents`);
    
    console.log('✅ Contenu du sous-dossier récupéré');
    console.log('Nom du sous-dossier:', response.data.name);
    console.log('Fichiers:', response.data.files?.length || 0);
    
    if (response.data.files && response.data.files.length > 0) {
      const file = response.data.files[0];
      console.log('✅ Fichier trouvé avec métadonnées');
      console.log('Nom:', file.name);
      console.log('Tags:', file.tags);
      console.log('Status:', file.status);
      
      if (file.tags && file.tags.length > 0) {
        console.log('✅ Tags présents:', file.tags);
      } else {
        console.log('❌ Aucun tag trouvé');
      }
      
      if (file.status) {
        console.log('✅ Status présent:', file.status);
      } else {
        console.log('❌ Aucun status trouvé');
      }
    } else {
      console.log('❌ Aucun fichier trouvé');
    }
    
    return true;
  } catch (error) {
    console.log('❌ Erreur récupération contenu sous-dossier:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test 7: Test de recherche
async function testSearch() {
  console.log('\n=== Test 7: Test de recherche ===');
  try {
    const response = await api.get('/folders/search?q=test');
    
    console.log('✅ Recherche réussie');
    console.log('Résultats:', response.data.length);
    
    response.data.forEach(result => {
      console.log(`- ${result.type}: ${result.name}`);
    });
    
    return true;
  } catch (error) {
    console.log('❌ Erreur recherche:', error.response?.data?.message || error.message);
    return false;
  }
}

// Fonction principale
async function runTests() {
  console.log('🚀 Démarrage des tests de correction...\n');
  
  const tests = [
    testLogin,
    testCreateMainFolder,
    testCreateSubfolder,
    testGetMainFolderContents,
    testUploadFileWithMetadata,
    testGetSubfolderContents,
    testSearch
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    try {
      const result = await test();
      if (result) passedTests++;
    } catch (error) {
      console.log('❌ Erreur inattendue:', error.message);
    }
  }
  
  console.log('\n=== Résumé des tests ===');
  console.log(`Tests réussis: ${passedTests}/${tests.length}`);
  
  if (passedTests === tests.length) {
    console.log('🎉 Tous les tests sont passés ! Les corrections fonctionnent correctement.');
  } else {
    console.log('⚠️ Certains tests ont échoué. Vérifiez les erreurs ci-dessus.');
  }
}

// Exécuter les tests
runTests().catch(console.error); 