/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Button,
  TextInput,
  StyleSheet,
  ScrollView,
  PermissionsAndroid,
  ToastAndroid,
  Platform,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { WebView } from 'react-native-webview';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    backgroundColor: '#282c34',
  },
  twobuttonContainer: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 25,
    marginBottom: 10,
    gap: 10,
    justifyContent: 'center',
  },
  buttonContainer: {
    marginBottom: 10,
    alignItems: 'center',
  },
  pointContainer: {
    marginBottom: 20,
    alignItems: 'center',
    backgroundColor: '#4a4e69',
    borderRadius: 10,
    padding: 10,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    borderColor: '#FFFFFF',
    borderWidth: 1,
    padding: 8,
    textAlign: 'center',
    marginRight: 10,
  },
  mapView: {
    width: '100%',
    height: 300,
    marginTop: 20,
  },
});

interface Location {
  latitude: number;
  longitude: number;
  altitude: number | null;
}

const App = () => {
  const [pontoA, setPontoA] = useState<Location | null>(null);
  const [pontoB, setPontoB] = useState<Location | null>(null);
  const [latLng, setLatLng] = useState<string>('');
  const [showMap, setShowMap] = useState(false);
  const [mapUri, setMapUri] = useState('');

  const solicitarPermissaoLocalizacao = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Permissão de Acesso à Localização',
            message: 'Precisamos acessar sua localização',
            buttonNeutral: 'Perguntar Depois',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          ToastAndroid.show(
            'Permissão de localização negada',
            ToastAndroid.LONG,
          );
          return false;
        }
        return true;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return false;
  };

  const obterLocalizacao = async (
    setPoint: React.Dispatch<React.SetStateAction<Location | null>>,
  ) => {
    const possuiPermissao = await solicitarPermissaoLocalizacao();
    if (possuiPermissao) {
      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude, altitude } = position.coords;
          setPoint({ latitude, longitude, altitude });
          ToastAndroid.show(
            `Localização definida: ${latitude}, ${longitude}`,
            ToastAndroid.SHORT,
          );
        },
        error => {
          console.log(error);
          ToastAndroid.show('Erro ao obter localização', ToastAndroid.LONG);
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 },
      );
    }
  };

  const randLocalizacao = (
    setPoint: React.Dispatch<React.SetStateAction<Location | null>>,
  ) => {
    const latitude = -90 + Math.random() * 180; // -90 a 90
    const longitude = -180 + Math.random() * 360; // -180 a 180
    setPoint({ latitude, longitude, altitude: null });
    ToastAndroid.show(
      `Localização aleatória definida: ${latitude.toFixed(
        6,
      )}, ${longitude.toFixed(6)}`,
      ToastAndroid.SHORT,
    );
  };

  const calcularDistancia = () => {
    if (pontoA && pontoB) {
      const { latitude: lat1, longitude: lon1 } = pontoA;
      const { latitude: lat2, longitude: lon2 } = pontoB;
      const R = 6371e3; // metros
      const phi1 = (lat1 * Math.PI) / 180; // φ, λ em radianos
      const phi2 = (lat2 * Math.PI) / 180;
      const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
      const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

      const a =
        Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
        Math.cos(phi1) *
          Math.cos(phi2) *
          Math.sin(deltaLambda / 2) *
          Math.sin(deltaLambda / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      const distancia = R * c; // em metros
      ToastAndroid.show(
        `Distância: ${distancia.toFixed(6)} m`,
        ToastAndroid.LONG,
      );
    } else {
      ToastAndroid.show(
        'Defina ambas as localizações primeiro',
        ToastAndroid.LONG,
      );
    }
  };

  const setLatLngFromGps = async () => {
    const possuiPermissao = await solicitarPermissaoLocalizacao();
    if (possuiPermissao) {
      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          setLatLng(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          ToastAndroid.show(
            `Lat/Lng obtido: ${latitude}, ${longitude}`,
            ToastAndroid.SHORT,
          );
        },
        error => {
          console.log(error);
          ToastAndroid.show('Erro ao obter Lat/Lng', ToastAndroid.LONG);
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 },
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.twobuttonContainer}>
        <Button
          title="GET LOCATION"
          onPress={() => {
            setLatLngFromGps();
          }}
          color="#4A90E2"
        />
        <Button
          title="RESETAR"
          onPress={() => {
            setPontoA(null);
            setPontoB(null);
            setShowMap(false);
          }}
          color="#E28F4A"
        />
      </View>
      <View style={styles.pointContainer}>
        <Text style={styles.label}>Lat/Lng</Text>
        <TextInput
          style={styles.input}
          placeholder="Latitude, Longitude"
          editable={false}
          value={latLng}
        />
      </View>
      <View style={styles.pointContainer}>
        <Text style={styles.label}>Ponto A</Text>
        <View style={styles.actionsContainer}>
          <Button
            title="VER"
            onPress={() => {
              if (pontoA) {
                setShowMap(true);
                setMapUri(
                  `https://www.google.com/maps/search/?api=1&query=${pontoA.latitude},${pontoA.longitude}`,
                );
              }
            }}
            color="#FFD700"
            disabled={!pontoA}
          />
          <Button
            title="LER"
            onPress={() => obterLocalizacao(setPontoA)}
            color="#FFD700"
          />
          <TextInput
            style={styles.input}
            placeholder="Latitude, Longitude"
            editable={false}
            value={
              pontoA
                ? `${pontoA.latitude.toFixed(3)}, ${pontoA.longitude.toFixed(
                    3,
                  )}`
                : ''
            }
          />
        </View>
      </View>
      <View style={styles.pointContainer}>
        <Text style={styles.label}>Ponto B</Text>
        <View style={styles.actionsContainer}>
          <Button
            title="VER"
            onPress={() => {
              if (pontoB) {
                setShowMap(true);
                setMapUri(
                  `https://www.google.com/maps/search/?api=1&query=${pontoB.latitude},${pontoB.longitude}`,
                );
              }
            }}
            color="#FF4500"
            disabled={!pontoB}
          />
          <Button
            title="LER"
            onPress={() => obterLocalizacao(setPontoB)}
            color="#FF4500"
          />
          <Button
            title="RAND"
            onPress={() => randLocalizacao(setPontoB)}
            color="#FF4500"
          />
          <TextInput
            style={styles.input}
            placeholder="Latitude, Longitude"
            editable={false}
            value={
              pontoB
                ? `${pontoB.latitude.toFixed(3)}, ${pontoB.longitude.toFixed(
                    3,
                  )}`
                : ''
            }
          />
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <Button
          title="CALCULAR DISTÂNCIA"
          onPress={calcularDistancia}
          color="#00FF00"
        />
      </View>
      {showMap && <WebView source={{ uri: mapUri }} style={styles.mapView} />}
    </ScrollView>
  );
};

export default App;
