import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { generateWorkerQR } from '../services/api';

const SettingsModal = ({ visible, onClose, workers }) => {
  const [newWorkerName, setNewWorkerName] = useState('');
  const [qrData, setQrData] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [qrExpiration, setQrExpiration] = useState(null);

  const generateWorkerQRCode = async (workerId) => {
    try {
      const result = await generateWorkerQR(workerId);
      
      if (result.qrData) {
        setQrData(result.qrData);
        setSelectedWorker(workerId);
        
        // Calcular tiempo restante
        const expiresIn = Math.max(0, Math.floor((result.expiresAt - Date.now()) / 1000));
        setQrExpiration(expiresIn);
        
        // Actualizar contador
        const interval = setInterval(() => {
          setQrExpiration(prev => {
            const newVal = prev - 1;
            if (newVal <= 0) {
              clearInterval(interval);
              setQrData(null);
              return 0;
            }
            return newVal;
          });
        }, 1000);
      }
    } catch (error) {
      console.error('Error al generar QR:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>
          
          <Text style={styles.modalTitle}>Configuración</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Agregar Nuevo Empleado</Text>
            <View style={styles.addForm}>
              <TextInput
                style={styles.input}
                placeholder="Nombre del empleado"
                value={newWorkerName}
                onChangeText={setNewWorkerName}
              />
              <Button 
                title="Agregar"
                onPress={() => {
                  // Aquí implementarías la lógica para agregar un nuevo empleado
                  setNewWorkerName('');
                }}
                color="#25D366"
              />
            </View>
          </View>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Empleados Existentes</Text>
            <View style={styles.workersList}>
              {workers
                .filter(worker => worker.role === 'worker')
                .map(worker => (
                  <View key={worker.id} style={styles.workerItem}>
                    <Text>{worker.name}</Text>
                    <TouchableOpacity
                      style={styles.qrButton}
                      onPress={() => generateWorkerQRCode(worker.id)}
                    >
                      <Text style={styles.qrButtonText}>Generar QR</Text>
                    </TouchableOpacity>
                  </View>
                ))}
            </View>
          </View>
          
          {qrData && selectedWorker && (
            <View style={styles.qrSection}>
              <Text style={styles.qrTitle}>
                QR para {workers.find(w => w.id === selectedWorker)?.name}
              </Text>
              
              <View style={styles.qrCodeContainer}>
                <QRCode
                  value={qrData}
                  size={200}
                />
              </View>
              
              <Text style={styles.expirationText}>
                Expira en: {formatTime(qrExpiration)}
              </Text>
              
              <Text style={styles.instructionText}>
                Este código permite al empleado iniciar sesión en la app móvil
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    maxHeight: '80%',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 15,
    zIndex: 1,
  },
  closeText: {
    fontSize: 24,
    color: '#555',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  addForm: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  input: {
    flex: 1,
    height: 40,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  workersList: {
    maxHeight: 150,
  },
  workerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  qrButton: {
    backgroundColor: '#25D366',
    padding: 8,
    borderRadius: 5,
  },
  qrButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  qrSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
  },
  qrTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  qrCodeContainer: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 10,
  },
  expirationText: {
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 5,
  },
  instructionText: {
    color: '#555',
    textAlign: 'center',
    fontSize: 14,
  },
});

export default SettingsModal;