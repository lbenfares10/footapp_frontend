import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch, Alert, Platform, ActivityIndicator, FlatList } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import * as Location from "expo-location";
import { createBoundingBox, reverseGeocode, searchSoccerPitches } from "../services/osm";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { http } from "../../../shared/lib/http";
import { createMatch } from "../api";
import TerrainInputRow from "../components/TerrainInputRow";
import MapPickerModal from "../components/MapPickerModel";
import { palette } from "../../../shared/styles/theme";
import TerrainOverlayList from "../components/TerrainOverlayList";

const FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;

export default function Publish() {
  const [ville, setVille] = useState("");
  const [adresse, setAdresse] = useState("");
  const [nomTerrain, setNomTerrain] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [format, setFormat] = useState<(typeof FORMATS)[number] | "">("");
  const [nbJoueursMax, setNbJoueursMax] = useState("10");
  const [autoAccept, setAutoAccept] = useState(true);
  const [participe, setParticipe] = useState(true);
  const [loading, setLoading] = useState(false);

  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [terrains, setTerrains] = useState<any[]>([]);
  const [terrainListVisible, setTerrainListVisible] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [pin, setPin] = useState<{ latitude: number; longitude: number } | null>(null);

  // --- géoloc init (même logique) ---
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission refusée", "Active la localisation pour utiliser cette fonctionnalité.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const curr = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setUserLocation(curr);
      // Ville auto
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${loc.coords.latitude}&lon=${loc.coords.longitude}`;
      const USER_AGENT = "footapp-mobile/1.0 (contact@tonapp.com)";
      try {
         const resp = await fetch(url, {
          headers: { "User-Agent": USER_AGENT, "Accept-Language": "fr" }
        });
        const text = await resp.text();
        const data = JSON.parse(text);
        setVille(data.address.city || data.address.town || data.address.village || "");
      } catch {}
    })();
  }, []); // volontairement 1 seule fois

  // --- terrains (Overpass) ---
  const loadTerrains = useCallback(async () => {
    if (!userLocation) return;
    setTerrainListVisible(true);
    setLoading(true);
    const bbox = createBoundingBox(userLocation, 0.018);
    const list = await searchSoccerPitches(bbox);
    setTerrains(list);
    setLoading(false);
  }, [userLocation]);

  const onSelectTerrain = useCallback(async (terrain: any) => {
    // auto-remplir depuis reverse geocode du "center"
    const center = terrain?.center ?? { lat: terrain?.lat, lon: terrain?.lon };
    const display = center ? await reverseGeocode({ latitude: center.lat, longitude: center.lon }) : "";
    setNomTerrain(terrain?.tags?.name || "");
    setAdresse(display);
    setTerrainListVisible(false);
  }, []);

  const onValidatePin = useCallback(async () => {
    if (!pin) return;
    const display = await reverseGeocode(pin);
    setAdresse(display);
    setTerrainListVisible(false);
    setShowMap(false);
  }, [pin]);

  // --- date/time pickers (identique) ---
  const openDate = () => setShowDate(true);
  const onPickIOS = (_: any, d?: Date) => { if (d) setDate(d); setShowDate(false); };
  const onPickAndroidDate = (_: any, d?: Date) => {
    if (d) {
      DateTimePickerAndroid.open({
        value: d, mode: "time", is24Hour: true,
        onChange: (_e2, t) => t && setDate(new Date(d.getFullYear(), d.getMonth(), d.getDate(), t.getHours?.() ?? t.getHours(), t.getMinutes?.() ?? t.getMinutes())),
      });
    }
    setShowDate(false);
  };

  // --- submit (identique, endpoint/params conservés) ---
  const submit = useCallback(async () => {
    if (!ville || !adresse || !format || !nbJoueursMax) {
      Alert.alert("Champs requis", "Renseigner ville, adresse, format et nombre de joueurs.");
      return;
    }
    setLoading(true);
    try {
        // à sortir d'ici
      const token = await AsyncStorage.getItem("authToken");
      if (!token) throw new Error("Session expirée");
      const base64 = token.split(".")[1];
      if (!base64) throw new Error("Token invalide");
      const json = JSON.parse(atob(base64.replace(/-/g, "+").replace(/_/g, "/")));
      const email = json?.sub as string;
      if (!email) throw new Error("Email introuvable dans le token");
      const u = await http.get(`/api/utilisateurs/email/${encodeURIComponent(email)}`);
      const createurId = u.data.id as number;
      if (createurId == null) throw new Error("Session expirée");

      const body = {
        dateHeure: date.toISOString(),
        format,
        nbJoueursMax: Number(nbJoueursMax),
        terrain: { nom: nomTerrain || undefined, ville, adresse },
      };
      await createMatch(body, { createurId, autoAccept, participe });

      Alert.alert("Succès", "Match créé avec succès");
      // reset minimal
      setAdresse("");
      setNomTerrain("");
      setFormat("");
      setNbJoueursMax("10");
    } catch (e: any) {
      const msg = e?.response?.data || e?.message || "Création échouée";
      Alert.alert("Erreur", String(msg));
    } finally {
      setLoading(false);
    }
  }, [ville, adresse, format, nbJoueursMax, date, nomTerrain, autoAccept, participe]);

  return (
    <View style={s.root}>
      <FlatList
        data={[]}
        keyExtractor={() => ""}
        renderItem={null}
        ListHeaderComponent={
          <>
            <Text style={s.title}>Publier un match</Text>

            <Text style={s.label}>Terrain</Text>
            <TerrainInputRow
              adresse={adresse}
              onOpenList={loadTerrains}
              onOpenMap={() => { setShowMap(true); userLocation && setPin(userLocation); }}
            />

            <MapPickerModal
              visible={showMap}
              initial={{ latitude: userLocation?.latitude || 33.5731, longitude: userLocation?.longitude || -7.5898 }}
              pin={pin}
              onChangePin={setPin}
              onValidate={onValidatePin}
              onCancel={() => setShowMap(false)}
            />

            <Text style={s.label}>Ville</Text>
            <TextInput style={s.input} value={ville} onChangeText={setVille} placeholder="Ville" placeholderTextColor={palette.secondary} />

            <Text style={s.label}>Nom du terrain (optionnel)</Text>
            <TextInput style={s.input} value={nomTerrain} onChangeText={setNomTerrain} placeholder="Nom du terrain" placeholderTextColor={palette.secondary} />

            <Text style={s.label}>Date</Text>
            <TouchableOpacity style={s.input} onPress={openDate}>
              <Text style={s.value}>{date.toLocaleString()}</Text>
            </TouchableOpacity>

            {showDate && Platform.OS === "ios" && (
              <DateTimePicker value={date} mode="datetime" onChange={onPickIOS} minimumDate={new Date()} display="inline" />
            )}
            {showDate && Platform.OS === "android" && (
              <DateTimePicker value={date} mode="date" onChange={onPickAndroidDate} minimumDate={new Date()} display="calendar" />
            )}

            <Text style={s.label}>Format</Text>
            <View style={s.grid}>
              {FORMATS.map((f) => (
                <TouchableOpacity key={f} onPress={() => setFormat(f)} style={[s.chip, format === f && s.chipActive]}>
                  <Text style={[s.chipText, format === f && s.chipTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.label}>Nombre de joueurs max</Text>
            <TextInput
              style={s.input}
              value={nbJoueursMax}
              keyboardType="number-pad"
              onChangeText={setNbJoueursMax}
              placeholder="ex: 10"
              placeholderTextColor={palette.secondary}
            />

            <View style={s.row}>
              <Text style={s.labelInline}>Accepter auto</Text>
              <Switch value={autoAccept} onValueChange={setAutoAccept} />
            </View>

            <View style={s.row}>
              <Text style={s.labelInline}>Je participe</Text>
              <Switch value={participe} onValueChange={setParticipe} />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={[s.cta, (loading || !ville || !adresse || !format) && s.ctaDisabled]}
              onPress={submit}
              disabled={loading || !ville || !adresse || !format}
            >
              {loading ? <ActivityIndicator color={palette.background} /> : <Text style={s.ctaText}>Publier</Text>}
            </TouchableOpacity>

            <TerrainOverlayList
              visible={terrainListVisible}
              loading={loading}
              terrains={terrains}
              onSelect={onSelectTerrain}
              onClose={() => setTerrainListVisible(false)}
            />
          </>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  title: { color: palette.text.primary, fontSize: 20, fontWeight: "700", marginBottom: 12, paddingHorizontal: 12, paddingTop: 8 },

  label: { color: palette.text.secondary, marginTop: 10, marginBottom: 6, paddingHorizontal: 12 },
  labelInline: { color: palette.text.secondary },

  input: {
    backgroundColor: palette.surface,
    color: palette.text.primary,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.border,
    marginHorizontal: 12,
  },
  value: { color: palette.text.primary },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4, paddingHorizontal: 12 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, marginRight: 8, marginBottom: 4 },
  chipActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  chipText: { color: palette.text.primary, fontWeight: "700" },
  chipTextActive: { color: palette.background },

  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, paddingHorizontal: 12 },

  cta: { backgroundColor: palette.primary, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 16, marginHorizontal: 12 },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: palette.background, fontWeight: "700", fontSize: 16 },
});
