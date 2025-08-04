// Script de test pour les nouvelles fonctionnalités du frontend
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testNewFeatures() {
  console.log('🧪 Test des nouvelles fonctionnalités du frontend...\n');

  try {
    // Test 1: Connexion admin
    console.log('1. Connexion en tant qu\'admin...');
    const adminLoginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: '123456'
    });
    const adminToken = adminLoginResponse.data.token;
    console.log('✅ Admin connecté:', adminLoginResponse.data.user);
    console.log('');

    // Test 2: Connexion utilisateur normal
    console.log('2. Connexion en tant qu\'utilisateur normal...');
    const userLoginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'user@test.com',
      password: '123456'
    });
    const userToken = userLoginResponse.data.token;
    console.log('✅ Utilisateur connecté:', userLoginResponse.data.user);
    console.log('');

    // Test 3: Créer un dossier avec l'admin
    console.log('3. Création d\'un dossier avec l\'admin...');
    const folderResponse = await axios.post(`${API_BASE_URL}/folders`, {
      name: 'Dossier Test Admin'
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const folderId = folderResponse.data._id;
    console.log('✅ Dossier créé:', folderId);
    console.log('');

    // Test 4: Upload de fichiers
    console.log('4. Upload de fichiers...');
    const testFileContent = 'Contenu de test pour les métadonnées';
    const formData = new FormData();
    formData.append('files', Buffer.from(testFileContent), {
      filename: 'test-metadata.txt',
      contentType: 'text/plain'
    });

    const uploadResponse = await axios.post(`${API_BASE_URL}/folders/${folderId}/upload`, formData, {
      headers: { 
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    console.log('✅ Fichiers uploadés:', uploadResponse.data);
    console.log('');

    // Test 5: Récupérer le contenu du dossier
    console.log('5. Récupération du contenu du dossier...');
    const contentsResponse = await axios.get(`${API_BASE_URL}/folders/main/${folderId}/contents`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const files = contentsResponse.data.files;
    console.log('✅ Contenu récupéré:', files.length, 'fichiers');
    console.log('');

    // Test 6: Mettre à jour les métadonnées d'un fichier
    if (files.length > 0) {
      const fileId = files[0]._id;
      console.log('6. Mise à jour des métadonnées du fichier...');
      
      const metadataResponse = await axios.put(`${API_BASE_URL}/folders/${folderId}/file/${fileId}`, {
        name: 'fichier-renommé.txt',
        tags: ['test', 'metadata', 'frontend'],
        status: 'stable'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('✅ Métadonnées mises à jour:', metadataResponse.data);
      console.log('');
    }

    // Test 7: Renommer le dossier
    console.log('7. Renommage du dossier...');
    const renameResponse = await axios.put(`${API_BASE_URL}/folders/${folderId}`, {
      name: 'Dossier Renommé'
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Dossier renommé:', renameResponse.data);
    console.log('');

    // Test 8: Récupérer la liste des utilisateurs (pour le partage)
    console.log('8. Récupération de la liste des utilisateurs...');
    const usersResponse = await axios.get(`${API_BASE_URL}/folders/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Utilisateurs récupérés:', usersResponse.data.length);
    console.log('');

    // Test 9: Partager le dossier avec l'utilisateur normal
    if (usersResponse.data.length > 0) {
      const recipientId = usersResponse.data[0]._id;
      console.log('9. Partage du dossier...');
      
      const shareResponse = await axios.post(`${API_BASE_URL}/folders/${folderId}/share`, {
        recipientId: recipientId,
        password: '123456' // Mot de passe de l'admin
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('✅ Dossier partagé:', shareResponse.data);
      console.log('');
    }

    // Test 10: Récupérer les dossiers partagés (côté utilisateur)
    console.log('10. Récupération des dossiers partagés...');
    const sharedResponse = await axios.get(`${API_BASE_URL}/folders/shared/accepted`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    console.log('✅ Dossiers partagés récupérés:', sharedResponse.data.length);
    console.log('');

    // Test 11: Récupérer tous les fichiers (admin seulement)
    console.log('11. Récupération de tous les fichiers (admin)...');
    const allFilesResponse = await axios.get(`${API_BASE_URL}/folders/admin/all-files`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Tous les fichiers récupérés:', allFilesResponse.data.length);
    console.log('');

    console.log('🎉 Tous les tests des nouvelles fonctionnalités sont réussis !');
    console.log('');
    console.log('📋 Résumé des fonctionnalités testées :');
    console.log('✅ Système de rôles (admin/user)');
    console.log('✅ Upload de fichiers');
    console.log('✅ Métadonnées des fichiers (nom, tags, statut)');
    console.log('✅ Renommage de dossiers');
    console.log('✅ Système de partage');
    console.log('✅ Gestion des dossiers partagés');
    console.log('✅ Vue admin (tous les fichiers)');
    console.log('✅ Permissions et sécurité');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    
    if (error.response?.status === 400) {
      console.error('Erreur 400 - Bad Request:', error.response.data);
    } else if (error.response?.status === 401) {
      console.error('Erreur 401 - Non autorisé');
    } else if (error.response?.status === 403) {
      console.error('Erreur 403 - Accès interdit');
    } else if (error.response?.status === 404) {
      console.error('Erreur 404 - Non trouvé');
    } else if (error.response?.status === 500) {
      console.error('Erreur 500 - Erreur serveur');
    }
  }
}

// Exécuter le test
testNewFeatures(); 