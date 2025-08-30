import { useEffect, useRef, useState } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, CameraMode, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent } from 'expo';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [permissionResponse, requestPermissionLibrary] = MediaLibrary.usePermissions();
  const [hasAudioPermission, setHasAudioPermission] = useMicrophonePermissions();
  const cameraRef = useRef<CameraView>(null);
  const [video, setVideo] = useState('');
  const [mode, setMode] = useState<CameraMode>("video");
  const [facing, setFacing] = useState<CameraType>("back");
  const [isRecording, setIsRecording] = useState(false);

  async function getPermissions() {
    if (permissionResponse && permissionResponse.status !== 'granted') {
      await requestPermissionLibrary();
    }
    if (permission && permission.status !== 'granted') {
      await requestPermission();
    }
    if (hasAudioPermission && hasAudioPermission.status !== 'granted') {
      await setHasAudioPermission();
    }
  }

  const player = useVideoPlayer(video, player => {
    player.loop = true;
    player.play();
  });

  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  const recordVideo = async () => {
    if (cameraRef.current) {
      setIsRecording(true);
      console.log('Video recording');
      try {
        const videoRecorded = await cameraRef.current.recordAsync();
        console.log('Video recorded:', videoRecorded?.uri);
        if (videoRecorded) {
          setVideo(videoRecorded.uri);
        }
        console.log('Video recorded:', video);
        await MediaLibrary.saveToLibraryAsync(video);
      } catch (error) {
        console.log('Error recording video:', error);

      }
    }
  }

  function stopRecording() {
    if (cameraRef.current) {
      console.log('Video recording stopped');
      cameraRef.current.stopRecording();
      setIsRecording(false);
      console.log('Video recorded:', video);
    }
  }

  useEffect(() => {
    getPermissions();
  }, []);

  if (video) {
    let saveVideo = () => {
      MediaLibrary.saveToLibraryAsync(video).then(() => {
        setVideo('');
      });
    };

    return (
      <View style={styles.contentContainer}>
        <VideoView style={styles.video} player={player} allowsFullscreen allowsPictureInPicture />
        <View style={styles.controlsContainer}>
          <Button
            title={isPlaying ? 'Pause' : 'Play'}
            onPress={() => {
              if (isPlaying) {
                player.pause();
              } else {
                player.play();
              }
            }}
          />
          <Button title="Gravar outro vídeo" onPress={() => setVideo('')} />
          <Button title="Salvar" onPress={saveVideo} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        ref={cameraRef}
        mode={mode}
      />
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={isRecording ? stopRecording : recordVideo} >
          <Text style={styles.text}>{isRecording ? 'Parar' : 'Gravar'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 64,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    width: '100%',
    paddingHorizontal: 64,
  },
  button: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  contentContainer: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  controlsContainer: {
    padding: 15,
    flexDirection: 'row',
    gap: 10,
  },
});