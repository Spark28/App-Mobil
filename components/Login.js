import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import QRScanner from './QRScanner';
import EmployeeQRScanner from './EmployeeQRScanner';
import { login } from '../api';

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAdminQR, setShowAdminQR] = useState(false);
  const [showEmployeeQR, setShowEmployeeQR] = useState(false);
  const [loginType, setLoginType] = useState('admin');

  const handleSubmit = async () => {
    if (loginType !== 'admin') {
      setError('Usa el escáner QR para empleados');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const result = await login(username, password);
      
      if (result.accessToken) {
        onLoginSuccess(result);
      } else {
        setError(result.message || 'Error de inicio de sesión');
      }
    } catch (err) {
      setError('Error de red');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {showAdminQR && (
        <QRScanner onClose={() => setShowAdminQR(false)} />
      )}
      
      {showEmployeeQR && (
        <EmployeeQRScanner 
          onLoginSuccess={onLoginSuccess} 
          onClose={() => setShowEmployeeQR(false)} 
        />
      )}
      
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tabButton, loginType === 'admin' && styles.activeTab]}
          onPress={() => setLoginType('admin')}
        >
          <Text style={styles.tabText}>Administrador</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tabButton, loginType === 'employee' && styles.activeTab]}
          onPress={() => setLoginType('employee')}
        >
          <Text style={styles.tabText}>Empleado</Text>
        </TouchableOpacity>
      </View>

      {loginType === 'admin' ? (
        <View style={styles.formContainer}>
          <Text style={styles.title}>Inicio de Sesión Administrador</Text>
          
          {error ? <Text style={styles.error}>{error}</Text> : null}
          
          <TextInput
            style={styles.input}
            placeholder="Usuario"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          
          {isLoading ? (
            <ActivityIndicator size="large" color="#25D366" />
          ) : (
            <Button
              title="Iniciar Sesión"
              onPress={handleSubmit}
              color="#25D366"
            />
          )}
          
          <TouchableOpacity 
            style={styles.qrButton}
            onPress={() => setShowAdminQR(true)}
          >
            <Text style={styles.qrButtonText}>Escanear QR de WhatsApp</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.employeeContainer}>
          <Text style={styles.title}>Inicio de Sesión Empleado</Text>
          <Text style={styles.instruction}>
            Escanea el código QR proporcionado por el administrador
          </Text>
          
          <TouchableOpacity 
            style={styles.qrButton}
            onPress={() => setShowEmployeeQR(true)}
          >
            <Text style={styles.qrButtonText}>Escanear Código QR</Text>
          </TouchableOpacity>
          
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f0f2f5',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#e0e0e0',
  },
  tabButton: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#25D366',
  },
  tabText: {
    fontWeight: 'bold',
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  employeeContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  instruction: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  error: {
    color: 'red',
    marginBottom: 15,
    textAlign: 'center',
  },
  qrButton: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#128C7E',
    borderRadius: 5,
    alignItems: 'center',
  },
  qrButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default Login;