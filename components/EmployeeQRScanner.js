// ##################################################################
// # ARCHIVO 5: components/EmployeeQRScanner.js
// ##################################################################
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import { Camera } from 'expo-camera';
import { loginWithQR } from '../api';

export default function EmployeeQRScanner({ onLoginSuccess, onClose }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      console.log("LOG: Solicitando permiso para la cámara...");
      const { status } = await Camera.requestCameraPermissionsAsync();
      console.log("LOG: Estado del permiso:", status);
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned) return;
    
    setScanned(true);
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await loginWithQR(data);
      if (result.accessToken) {
        onLoginSuccess(result);
        onClose();
      } else {
        setError(result.message || 'Credenciales inválidas');
        setScanned(false);
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
      setScanned(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (hasPermission === null) {
    return <View style={styles.container}><Text>Solicitando permiso para la cámara...</Text></View>;
  }
  if (hasPermission === false) {
    return <View style={styles.container}><Text style={styles.errorText}>No se otorgó permiso para usar la cámara</Text><Button title="Cerrar" onPress={onClose} /></View>;
  }

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#25D366" />
          <Text style={styles.loadingText}>Verificando código...</Text>
        </View>
      ) : (
        <Camera
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
      )}
      
      <View style={styles.overlay}>
        <View style={styles.border} />
        <Text style={styles.instruction}>Escanea el código QR proporcionado por el administrador</Text>
      </View>
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Reintentar" onPress={() => setScanned(false)} />
        </View>
      )}
      
      <View style={styles.cancelButton}>
        <Button title="Cancelar" onPress={onClose} color="red" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  border: { width: 250, height: 250, borderWidth: 2, borderColor: '#25D366', borderRadius: 10 },
  instruction: { position: 'absolute', bottom: 100, color: 'white', fontSize: 16, textAlign: 'center', paddingHorizontal: 20, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 10, padding: 10 },
  errorContainer: { position: 'absolute', bottom: 150, left: 20, right: 20, backgroundColor: 'rgba(255,0,0,0.7)', padding: 15, alignItems: 'center', borderRadius: 10 },
  errorText: { color: 'white', fontSize: 16, marginBottom: 10 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
  loadingText: { color: 'white', marginTop: 20, fontSize: 18 },
  cancelButton: { position: 'absolute', bottom: 40 }
});