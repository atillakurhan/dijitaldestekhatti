import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Request } from '../types';
import { UserPlus, X, Phone, Calendar, FileText, MapPin, History, Building, Loader2 } from 'lucide-react';
import { getDistrictsFromOSM, getNeighborhoodsFromOSM, geocodeAddress } from '../utils/geocoding';

interface CreateRequestFormProps {
  onClose: () => void;
  onAddRequest: (request: Omit<Request, 'id' | 'time' | 'status'>) => void;
  existingRequests?: Request[];
}

// Türkiye'nin tüm şehirleri ve merkez koordinatları
const turkishCities: Record<string, { lat: number; lng: number; districts?: string[] }> = {
  'Adana': { lat: 36.9914, lng: 35.3308, districts: ['Seyhan', 'Yüreğir', 'Çukurova', 'Sarıçam', 'Karaisalı', 'Aladağ', 'Ceyhan', 'Feke', 'İmamoğlu', 'Karaisalı', 'Karataş', 'Kozan', 'Pozantı', 'Saimbeyli', 'Tufanbeyli', 'Yumurtalık'] },
  'Adıyaman': { lat: 37.7636, lng: 38.2786, districts: ['Merkez', 'Besni', 'Çelikhan', 'Gerger', 'Gölbaşı', 'Kahta', 'Samsat', 'Sincik', 'Tut'] },
  'Afyonkarahisar': { lat: 38.7636, lng: 30.5406, districts: ['Merkez', 'Başmakçı', 'Bayat', 'Bolvadin', 'Çay', 'Çobanlar', 'Dazkırı', 'Dinar', 'Emirdağ', 'Evciler', 'Hocalar', 'İhsaniye', 'İscehisar', 'Kızılören', 'Sandıklı', 'Sinanpaşa', 'Sultandağı', 'Şuhut'] },
  'Ağrı': { lat: 39.7217, lng: 43.0567, districts: ['Merkez', 'Diyadin', 'Doğubayazıt', 'Eleşkirt', 'Hamur', 'Patnos', 'Taşlıçay', 'Tutak'] },
  'Amasya': { lat: 40.6533, lng: 35.8331, districts: ['Merkez', 'Göynücek', 'Gümüşhacıköy', 'Hamamözü', 'Merzifon', 'Suluova', 'Taşova'] },
  'Ankara': { lat: 39.9334, lng: 32.8597, districts: ['Altındağ', 'Ayaş', 'Bala', 'Beypazarı', 'Çamlıdere', 'Çankaya', 'Çubuk', 'Elmadağ', 'Güdül', 'Haymana', 'Kalecik', 'Kızılcahamam', 'Nallıhan', 'Polatlı', 'Şereflikoçhisar', 'Yenimahalle', 'Gölbaşı', 'Keçiören', 'Mamak', 'Sincan', 'Etimesgut', 'Pursaklar'] },
  'Antalya': { lat: 36.8969, lng: 30.7133, districts: ['Merkez', 'Akseki', 'Alanya', 'Elmalı', 'Finike', 'Gazipaşa', 'Gündoğmuş', 'İbradı', 'Kaş', 'Kemer', 'Korkuteli', 'Kumluca', 'Manavgat', 'Serik'] },
  'Artvin': { lat: 41.1828, lng: 41.8183, districts: ['Merkez', 'Ardanuç', 'Arhavi', 'Borçka', 'Hopa', 'Murgul', 'Şavşat', 'Yusufeli'] },
  'Aydın': { lat: 37.8444, lng: 27.8458, districts: ['Merkez', 'Bozdoğan', 'Buharkent', 'Çine', 'Didim', 'Efeler', 'Germencik', 'İncirliova', 'Karacasu', 'Karpuzlu', 'Koçarlı', 'Köşk', 'Kuşadası', 'Kuyucak', 'Nazilli', 'Söke', 'Sultanhisar', 'Yenipazar'] },
  'Balıkesir': { lat: 39.6484, lng: 27.8826, districts: ['Merkez', 'Ayvalık', 'Balya', 'Bandırma', 'Bigadiç', 'Burhaniye', 'Dursunbey', 'Edremit', 'Erdek', 'Gömeç', 'Gönen', 'Havran', 'İvrindi', 'Kepsut', 'Manyas', 'Marmara', 'Savaştepe', 'Sındırgı', 'Susurluk'] },
  'Bilecik': { lat: 40.1425, lng: 29.9792, districts: ['Merkez', 'Bozüyük', 'Gölpazarı', 'İnhisar', 'Osmaneli', 'Pazaryeri', 'Söğüt', 'Yenipazar'] },
  'Bingöl': { lat: 38.8847, lng: 40.4981, districts: ['Merkez', 'Adaklı', 'Genç', 'Karlıova', 'Kiğı', 'Solhan', 'Yayladere', 'Yedisu'] },
  'Bitlis': { lat: 38.4000, lng: 42.1167, districts: ['Merkez', 'Adilcevaz', 'Ahlat', 'Güroymak', 'Hizan', 'Mutki', 'Tatvan'] },
  'Bolu': { lat: 40.7333, lng: 31.6000, districts: ['Merkez', 'Dörtdivan', 'Gerede', 'Göynük', 'Kıbrıscık', 'Mengen', 'Mudurnu', 'Seben', 'Yeniçağa'] },
  'Burdur': { lat: 37.7208, lng: 30.2908, districts: ['Merkez', 'Ağlasun', 'Altınyayla', 'Bucak', 'Çavdır', 'Çeltikçi', 'Gölhisar', 'Karamanlı', 'Kemer', 'Tefenni', 'Yeşilova'] },
  'Bursa': { lat: 40.1826, lng: 29.0665, districts: ['Osmangazi', 'Nilüfer', 'Yıldırım', 'Mudanya', 'Gemlik', 'Orhangazi', 'İnegöl', 'Karacabey', 'Mustafakemalpaşa', 'Orhaneli', 'Büyükorhan', 'Harmancık', 'Keles', 'Gürsu', 'Kestel'] },
  'Çanakkale': { lat: 40.1553, lng: 26.4142, districts: ['Merkez', 'Ayvacık', 'Bayramiç', 'Biga', 'Bozcaada', 'Çan', 'Eceabat', 'Ezine', 'Gelibolu', 'Gökçeada', 'Lapseki', 'Yenice'] },
  'Çankırı': { lat: 40.6019, lng: 33.6153, districts: ['Merkez', 'Atkaracalar', 'Bayramören', 'Çerkeş', 'Eldivan', 'Ilgaz', 'Kızılırmak', 'Korgun', 'Kurşunlu', 'Orta', 'Şabanözü', 'Yapraklı'] },
  'Çorum': { lat: 40.5489, lng: 34.9533, districts: ['Merkez', 'Alaca', 'Bayat', 'Boğazkale', 'Dodurga', 'İskilip', 'Kargı', 'Laçin', 'Mecitözü', 'Oğuzlar', 'Ortaköy', 'Osmancık', 'Sungurlu', 'Uğurludağ'] },
  'Denizli': { lat: 37.7765, lng: 29.0864, districts: ['Merkez', 'Acıpayam', 'Babadağ', 'Baklan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Buldan', 'Çal', 'Çameli', 'Çardak', 'Çivril', 'Güney', 'Honaz', 'Kale', 'Sarayköy', 'Serinhisar', 'Tavas', 'Pamukkale'] },
  'Diyarbakır': { lat: 37.9144, lng: 40.2306, districts: ['Bağlar', 'Bismil', 'Çermik', 'Çınar', 'Çüngüş', 'Dicle', 'Eğil', 'Ergani', 'Hani', 'Hazro', 'Kayapınar', 'Kocaköy', 'Kulp', 'Lice', 'Silvan', 'Sur', 'Yenişehir'] },
  'Edirne': { lat: 41.6772, lng: 26.5556, districts: ['Merkez', 'Enez', 'Havsa', 'İpsala', 'Keşan', 'Lalapaşa', 'Meriç', 'Süloğlu', 'Uzunköprü'] },
  'Elazığ': { lat: 38.6747, lng: 39.2228, districts: ['Merkez', 'Ağın', 'Alacakaya', 'Arıcak', 'Baskil', 'Karakoçan', 'Keban', 'Kovancılar', 'Maden', 'Palu', 'Sivrice'] },
  'Erzincan': { lat: 39.7500, lng: 39.5000, districts: ['Merkez', 'Çayırlı', 'İliç', 'Kemah', 'Kemaliye', 'Otlukbeli', 'Refahiye', 'Tercan', 'Üzümlü'] },
  'Erzurum': { lat: 39.9042, lng: 41.2679, districts: ['Merkez', 'Aşkale', 'Aziziye', 'Çat', 'Hınıs', 'Horasan', 'İspir', 'Karaçoban', 'Karayazı', 'Köprüköy', 'Narman', 'Oltu', 'Olur', 'Palandöken', 'Pasinler', 'Pazaryolu', 'Şenkaya', 'Tekman', 'Tortum', 'Uzundere', 'Yakutiye'] },
  'Eskişehir': { lat: 39.7767, lng: 30.5206, districts: ['Odunpazarı', 'Tepebaşı', 'Alpu', 'Beylikova', 'Çifteler', 'Günyüzü', 'Han', 'İnönü', 'Mahmudiye', 'Mihalgazi', 'Mihalıççık', 'Sarıcakaya', 'Seyitgazi', 'Sivrihisar'] },
  'Gaziantep': { lat: 37.0662, lng: 37.3833, districts: ['Şahinbey', 'Şehitkamil', 'Oğuzeli', 'Araban', 'İslahiye', 'Karkamış', 'Nizip', 'Nurdağı', 'Yavuzeli'] },
  'Giresun': { lat: 40.9128, lng: 38.3894, districts: ['Merkez', 'Alucra', 'Bulancak', 'Çanakçı', 'Dereli', 'Doğankent', 'Espiye', 'Eynesil', 'Görele', 'Güce', 'Keşap', 'Piraziz', 'Şebinkarahisar', 'Tirebolu', 'Yağlıdere'] },
  'Gümüşhane': { lat: 40.4603, lng: 39.5086, districts: ['Merkez', 'Kelkit', 'Köse', 'Kürtün', 'Şiran', 'Torul'] },
  'Hakkari': { lat: 37.5744, lng: 43.7408, districts: ['Merkez', 'Çukurca', 'Şemdinli', 'Yüksekova'] },
  'Hatay': { lat: 36.4018, lng: 36.3498, districts: ['Antakya', 'Altınözü', 'Belen', 'Dörtyol', 'Erzin', 'Hassa', 'İskenderun', 'Kırıkhan', 'Kumlu', 'Reyhanlı', 'Samandağ', 'Yayladağı'] },
  'Isparta': { lat: 37.7648, lng: 30.5566, districts: ['Merkez', 'Aksu', 'Atabey', 'Eğirdir', 'Gelendost', 'Gönen', 'Keçiborlu', 'Senirkent', 'Sütçüler', 'Şarkikaraağaç', 'Uluborlu', 'Yalvaç', 'Yenişarbademli'] },
  'İçel (Mersin)': { lat: 36.8000, lng: 34.6333, districts: ['Akdeniz', 'Mezitli', 'Toroslar', 'Yenişehir', 'Anamur', 'Aydıncık', 'Bozyazı', 'Çamlıyayla', 'Erdemli', 'Gülnar', 'Mut', 'Silifke', 'Tarsus'] },
  'İstanbul': { lat: 41.0082, lng: 28.9784, districts: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Beyoğlu', 'Fatih', 'Bakırköy', 'Maltepe', 'Kartal', 'Pendik', 'Ataşehir', 'Beylikdüzü', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Zeytinburnu', 'Güngören', 'Küçükçekmece', 'Büyükçekmece', 'Silivri', 'Çatalca', 'Arnavutköy', 'Sarıyer', 'Beykoz', 'Kağıthane', 'Gaziosmanpaşa', 'Esenler', 'Sultangazi', 'Eyüpsultan', 'Bayrampaşa'] },
  'İzmir': { lat: 38.4237, lng: 27.1428, districts: ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Çiğli', 'Gaziemir', 'Narlıdere', 'Güzelbahçe', 'Balçova', 'Bayraklı', 'Aliağa', 'Bayındır', 'Bergama', 'Beydağ', 'Çeşme', 'Dikili', 'Foça', 'Karaburun', 'Kemalpaşa', 'Kınık', 'Kiraz', 'Menemen', 'Ödemiş', 'Seferihisar', 'Selçuk', 'Tire', 'Torbalı', 'Urla'] },
  'Kars': { lat: 40.6012, lng: 43.0975, districts: ['Merkez', 'Akyaka', 'Arpaçay', 'Digor', 'Kağızman', 'Sarıkamış', 'Selim', 'Susuz'] },
  'Kastamonu': { lat: 41.3767, lng: 33.7767, districts: ['Merkez', 'Abana', 'Ağlı', 'Araç', 'Azdavay', 'Bozkurt', 'Cide', 'Çatalzeytin', 'Daday', 'Devrekani', 'Doğanyurt', 'Hanönü', 'İhsangazi', 'İnebolu', 'Küre', 'Pınarbaşı', 'Seydiler', 'Şenpazar', 'Taşköprü', 'Tosya'] },
  'Kayseri': { lat: 38.7312, lng: 35.4787, districts: ['Melikgazi', 'Kocasinan', 'Talas', 'İncesu', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Tomarza', 'Yahyalı', 'Yeşilhisar', 'Bünyan', 'Develi', 'Felahiye', 'Hacılar', 'Özvatan'] },
  'Kırklareli': { lat: 41.7350, lng: 27.2250, districts: ['Merkez', 'Babaeski', 'Demirköy', 'Kofçaz', 'Lüleburgaz', 'Pehlivanköy', 'Pınarhisar', 'Vize'] },
  'Kırşehir': { lat: 39.1425, lng: 34.1708, districts: ['Merkez', 'Akçakent', 'Akpınar', 'Boztepe', 'Çiçekdağı', 'Kaman', 'Mucur'] },
  'Kocaeli': { lat: 40.8533, lng: 29.8815, districts: ['İzmit', 'Gebze', 'Gölcük', 'Kandıra', 'Karamürsel', 'Körfez', 'Derince', 'Başiskele', 'Çayırova', 'Darıca', 'Dilovası', 'Kartepe'] },
  'Konya': { lat: 37.8746, lng: 32.4932, districts: ['Merkez', 'Akören', 'Akşehir', 'Altınekin', 'Beyşehir', 'Bozkır', 'Cihanbeyli', 'Çeltik', 'Çumra', 'Derbent', 'Derebucak', 'Doğanhisar', 'Emirgazi', 'Ereğli', 'Güneysinir', 'Hadim', 'Halkapınar', 'Hüyük', 'Ilgın', 'Kadınhanı', 'Karapınar', 'Kulu', 'Sarayönü', 'Selçuklu', 'Seydişehir', 'Taşkent', 'Tuzlukçu', 'Yalıhüyük', 'Yunak'] },
  'Kütahya': { lat: 39.4167, lng: 29.9833, districts: ['Merkez', 'Altıntaş', 'Aslanapa', 'Çavdarhisar', 'Domaniç', 'Dumlupınar', 'Emet', 'Gediz', 'Hisarcık', 'Pazarlar', 'Simav', 'Şaphane', 'Tavşanlı'] },
  'Malatya': { lat: 38.3552, lng: 38.3095, districts: ['Battalgazi', 'Yeşilyurt', 'Akçadağ', 'Arapgir', 'Arguvan', 'Darende', 'Doğanşehir', 'Doğanyol', 'Hekimhan', 'Kale', 'Kuluncak', 'Pütürge', 'Yazıhan'] },
  'Manisa': { lat: 38.6191, lng: 27.4289, districts: ['Şehzadeler', 'Yunusemre', 'Ahmetli', 'Akhisar', 'Alaşehir', 'Demirci', 'Gölmarmara', 'Gördes', 'Kırkağaç', 'Köprübaşı', 'Kula', 'Salihli', 'Sarıgöl', 'Saruhanlı', 'Selendi', 'Soma', 'Turgutlu'] },
  'Kahramanmaraş': { lat: 37.5858, lng: 36.9371, districts: ['Dulkadiroğlu', 'Onikişubat', 'Afşin', 'Andırın', 'Çağlayancerit', 'Ekinözü', 'Elbistan', 'Göksun', 'Nurhak', 'Pazarcık', 'Türkoğlu'] },
  'Mardin': { lat: 37.3131, lng: 40.7436, districts: ['Artuklu', 'Dargeçit', 'Derik', 'Kızıltepe', 'Mazıdağı', 'Midyat', 'Nusaybin', 'Ömerli', 'Savur', 'Yeşilli'] },
  'Muğla': { lat: 37.2153, lng: 28.3636, districts: ['Bodrum', 'Dalaman', 'Datça', 'Fethiye', 'Kavaklıdere', 'Köyceğiz', 'Marmaris', 'Menteşe', 'Milas', 'Ortaca', 'Seydikemer', 'Ula', 'Yatağan'] },
  'Muş': { lat: 38.7433, lng: 41.5065, districts: ['Merkez', 'Bulanık', 'Hasköy', 'Korkut', 'Malazgirt', 'Varto'] },
  'Nevşehir': { lat: 38.6244, lng: 34.7239, districts: ['Merkez', 'Acıgöl', 'Avanos', 'Derinkuyu', 'Gülşehir', 'Hacıbektaş', 'Kozaklı', 'Ürgüp'] },
  'Niğde': { lat: 37.9667, lng: 34.6833, districts: ['Merkez', 'Altunhisar', 'Bor', 'Çamardı', 'Çiftlik', 'Ulukışla'] },
  'Ordu': { lat: 40.9839, lng: 37.8764, districts: ['Altınordu', 'Akkuş', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Fatsa', 'Gölköy', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabadüz', 'Kabataş', 'Korgan', 'Kumru', 'Mesudiye', 'Perşembe', 'Ulubey', 'Ünye'] },
  'Rize': { lat: 41.0201, lng: 40.5234, districts: ['Merkez', 'Ardeşen', 'Çamlıhemşin', 'Çayeli', 'Derepazarı', 'Fındıklı', 'Güneysu', 'Hemşin', 'İkizdere', 'İyidere', 'Kalkandere', 'Pazar'] },
  'Sakarya': { lat: 40.7569, lng: 30.3781, districts: ['Adapazarı', 'Akyazı', 'Arifiye', 'Erenler', 'Ferizli', 'Geyve', 'Hendek', 'Karapürçek', 'Karasu', 'Kaynarca', 'Kocaali', 'Pamukova', 'Sapanca', 'Serdivan', 'Söğütlü', 'Taraklı'] },
  'Samsun': { lat: 41.2867, lng: 36.3300, districts: ['İlkadım', 'Atakum', 'Canik', 'Tekkeköy', 'Alaçam', 'Asarcık', 'Ayvacık', 'Bafra', 'Çarşamba', 'Havza', 'Kavak', 'Ladik', 'Ondokuzmayıs', 'Salıpazarı', 'Terme', 'Vezirköprü', 'Yakakent'] },
  'Siirt': { lat: 37.9333, lng: 41.9500, districts: ['Merkez', 'Baykan', 'Eruh', 'Kurtalan', 'Pervari', 'Şirvan', 'Tillo'] },
  'Sinop': { lat: 42.0267, lng: 35.1556, districts: ['Merkez', 'Ayancık', 'Boyabat', 'Dikmen', 'Durağan', 'Erfelek', 'Gerze', 'Saraydüzü', 'Türkeli'] },
  'Sivas': { lat: 39.7477, lng: 37.0179, districts: ['Merkez', 'Akıncılar', 'Altınyayla', 'Divriği', 'Doğanşar', 'Gemerek', 'Gölova', 'Gürün', 'Hafik', 'İmranlı', 'Kangal', 'Koyulhisar', 'Şarkışla', 'Suşehri', 'Ulaş', 'Yıldızeli', 'Zara'] },
  'Tekirdağ': { lat: 40.9833, lng: 27.5167, districts: ['Süleymanpaşa', 'Çerkezköy', 'Çorlu', 'Ergene', 'Hayrabolu', 'Kapaklı', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Şarköy'] },
  'Tokat': { lat: 40.3167, lng: 36.5500, districts: ['Merkez', 'Almus', 'Artova', 'Başçiftlik', 'Erbaa', 'Niksar', 'Pazar', 'Reşadiye', 'Sulusaray', 'Turhal', 'Yeşilyurt', 'Zile'] },
  'Trabzon': { lat: 41.0015, lng: 39.7178, districts: ['Ortahisar', 'Akçaabat', 'Araklı', 'Arsin', 'Beşikdüzü', 'Çarşıbaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat', 'Köprübaşı', 'Maçka', 'Of', 'Şalpazarı', 'Sürmene', 'Tonya', 'Vakfıkebir', 'Yomra'] },
  'Tunceli': { lat: 39.1079, lng: 39.5400, districts: ['Merkez', 'Çemişgezek', 'Hozat', 'Mazgirt', 'Nazımiye', 'Ovacık', 'Pertek', 'Pülümür'] },
  'Şanlıurfa': { lat: 37.1674, lng: 38.7955, districts: ['Eyyübiye', 'Haliliye', 'Karaköprü', 'Akçakale', 'Birecik', 'Bozova', 'Ceylanpınar', 'Halfeti', 'Harran', 'Hilvan', 'Siverek', 'Suruç', 'Viranşehir'] },
  'Uşak': { lat: 38.6823, lng: 29.4082, districts: ['Merkez', 'Banaz', 'Eşme', 'Karahallı', 'Sivaslı', 'Ulubey'] },
  'Van': { lat: 38.4891, lng: 43.4089, districts: ['İpekyolu', 'Tuşba', 'Bahçesaray', 'Başkale', 'Çaldıran', 'Çatak', 'Edremit', 'Erciş', 'Gevaş', 'Gürpınar', 'Muradiye', 'Özalp', 'Saray'] },
  'Yozgat': { lat: 39.8200, lng: 34.8044, districts: ['Merkez', 'Akdağmadeni', 'Aydıncık', 'Boğazlıyan', 'Çandır', 'Çayıralan', 'Çekerek', 'Kadışehri', 'Saraykent', 'Sarıkaya', 'Sorgun', 'Şefaatli', 'Yerköy', 'Yenifakılı'] },
  'Zonguldak': { lat: 41.4564, lng: 31.7987, districts: ['Merkez', 'Alaplı', 'Çaycuma', 'Devrek', 'Gökçebey', 'Kilimli', 'Kozlu'] },
  'Aksaray': { lat: 38.3686, lng: 34.0375, districts: ['Merkez', 'Ağaçören', 'Eskil', 'Gülağaç', 'Güzelyurt', 'Ortaköy', 'Sarıyahşi'] },
  'Bayburt': { lat: 40.2552, lng: 40.2249, districts: ['Merkez', 'Aydıntepe', 'Demirözü'] },
  'Karaman': { lat: 37.1811, lng: 33.2150, districts: ['Merkez', 'Ayrancı', 'Başyayla', 'Ermenek', 'Kazımkarabekir', 'Sarıveliler'] },
  'Kırıkkale': { lat: 39.8468, lng: 33.5153, districts: ['Merkez', 'Bahşılı', 'Balışeyh', 'Çelebi', 'Delice', 'Karakeçili', 'Keskin', 'Sulakyurt', 'Yahşihan'] },
  'Batman': { lat: 37.8812, lng: 41.1351, districts: ['Merkez', 'Beşiri', 'Gercüş', 'Hasankeyf', 'Kozluk', 'Sason'] },
  'Şırnak': { lat: 37.5167, lng: 42.4500, districts: ['Merkez', 'Beytüşşebap', 'Cizre', 'Güçlükonak', 'İdil', 'Silopi', 'Uludere'] },
  'Bartın': { lat: 41.6344, lng: 32.3375, districts: ['Merkez', 'Amasra', 'Kurucaşile', 'Ulus'] },
  'Ardahan': { lat: 41.1100, lng: 42.7022, districts: ['Merkez', 'Çıldır', 'Damal', 'Göle', 'Hanak', 'Posof'] },
  'Iğdır': { lat: 39.9167, lng: 44.0333, districts: ['Merkez', 'Aralık', 'Karakoyunlu', 'Tuzluca'] },
  'Yalova': { lat: 40.6500, lng: 29.2667, districts: ['Merkez', 'Altınova', 'Armutlu', 'Çınarcık', 'Çiftlikköy', 'Termal'] },
  'Karabük': { lat: 41.2000, lng: 32.6333, districts: ['Merkez', 'Eflani', 'Eskipazar', 'Ovacık', 'Safranbolu', 'Yenice'] },
  'Kilis': { lat: 36.7167, lng: 37.1167, districts: ['Merkez', 'Elbeyli', 'Musabeyli', 'Polateli'] },
  'Osmaniye': { lat: 37.0742, lng: 36.2478, districts: ['Merkez', 'Bahçe', 'Düziçi', 'Hasanbeyli', 'Kadirli', 'Sumbas', 'Toprakkale'] },
  'Düzce': { lat: 40.8389, lng: 31.1633, districts: ['Merkez', 'Akçakoca', 'Cumayeri', 'Çilimli', 'Gölyaka', 'Gümüşova', 'Kaynaşlı', 'Yığılca'] }
};

// Şehir seçildiğinde ilçeleri getir
const getDistrictsForCity = (city: string): string[] => {
  return turkishCities[city]?.districts || [];
};

const CreateRequestForm = ({ onClose, onAddRequest, existingRequests = [] }: CreateRequestFormProps) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    type: 'Teknik Yardım',
    priority: 'Orta' as 'Yüksek' | 'Orta' | 'Düşük',
    phone: '',
    age: '',
    gender: '',
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    apartmentNo: '',
    notes: '',
    useExistingAddress: false,
    selectedExistingAddress: ''
  });

  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [availableNeighborhoods, setAvailableNeighborhoods] = useState<string[]>([]);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingNeighborhoods, setLoadingNeighborhoods] = useState(false);
  const [loadingCoordinates, setLoadingCoordinates] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // API expects Turkish type names; we show translated labels
  const requestTypes = [
    'Teknik Yardım',
    'Psikososyal Destek',
    'Gönüllü Yardımı',
    'Randevu Yardımı',
    'Sağlık Desteği',
    'Acil Durum'
  ] as const;
  const requestTypeKeys: Record<typeof requestTypes[number], string> = {
    'Teknik Yardım': 'type_technical',
    'Psikososyal Destek': 'type_psychosocial',
    'Gönüllü Yardımı': 'type_volunteer',
    'Randevu Yardımı': 'type_appointment',
    'Sağlık Desteği': 'type_health',
    'Acil Durum': 'type_emergency'
  };

  // İl seçildiğinde ilçeleri OSM'den çek
  useEffect(() => {
    if (formData.city) {
      // Önce statik listeden ilçeleri göster
      const staticDistricts = getDistrictsForCity(formData.city);
      setAvailableDistricts(staticDistricts);
      
      // OSM'den de ilçeleri çek (async)
      setLoadingDistricts(true);
      getDistrictsFromOSM(formData.city).then(osmDistricts => {
        if (osmDistricts.length > 0) {
          // Statik ve OSM ilçelerini birleştir
          const combined = [...new Set([...staticDistricts, ...osmDistricts])].sort();
          setAvailableDistricts(combined);
        }
        setLoadingDistricts(false);
      }).catch(() => {
        setLoadingDistricts(false);
      });
    } else {
      setAvailableDistricts([]);
      setAvailableNeighborhoods([]);
    }
  }, [formData.city]);

  // İlçe seçildiğinde mahalleleri OSM'den çek
  useEffect(() => {
    if (formData.city && formData.district) {
      setLoadingNeighborhoods(true);
      getNeighborhoodsFromOSM(formData.city, formData.district).then(neighborhoods => {
        setAvailableNeighborhoods(neighborhoods);
        setLoadingNeighborhoods(false);
      }).catch(() => {
        setLoadingNeighborhoods(false);
      });
    } else {
      setAvailableNeighborhoods([]);
    }
  }, [formData.city, formData.district]);

  // Önceki taleplerden benzersiz adresleri çıkar
  const uniqueAddresses = existingRequests
    .filter(req => req.location && req.location.city && req.location.district)
    .map(req => ({
      id: req.id,
      name: req.name,
      address: `${req.location?.city}, ${req.location?.district}${req.location?.neighborhood ? `, ${req.location.neighborhood}` : ''}${req.location?.street ? `, ${req.location.street}` : ''}${req.location?.apartmentNo ? `, Apt: ${req.location.apartmentNo}` : ''}`,
      location: req.location
    }))
    .filter((addr, index, self) => 
      index === self.findIndex(a => a.address === addr.address)
    );

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = t('createRequest.nameRequired');
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t('createRequest.phoneRequired');
    } else {
      // Telefon numarasından sadece rakamları al
      const phoneDigits = formData.phone.replace(/\D/g, '');
      // 11 haneli ve 0 ile başlamalı
      if (phoneDigits.length !== 11 || !phoneDigits.startsWith('0')) {
        newErrors.phone = t('createRequest.phoneFormat');
      }
    }

    if (formData.age && (isNaN(Number(formData.age)) || Number(formData.age) < 0 || Number(formData.age) > 150)) {
      newErrors.age = t('createRequest.ageInvalid');
    }

    if (formData.useExistingAddress) {
      if (!formData.selectedExistingAddress) {
        newErrors.selectedExistingAddress = t('createRequest.addressSelectRequired');
      }
    } else {
      if (!formData.city.trim()) {
        newErrors.city = t('createRequest.cityRequired');
      }
      // İlçe zorunlu değil, şehir merkez koordinatları kullanılabilir
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    let location;
    let fullAddress = '';

    if (formData.useExistingAddress && formData.selectedExistingAddress) {
      // Önceki adresten seçildi
      const selected = uniqueAddresses.find(addr => addr.id.toString() === formData.selectedExistingAddress);
      if (selected && selected.location) {
        location = selected.location;
        fullAddress = selected.address;
      }
    } else {
      // Yeni adres girildi - OSM'den koordinatları çek
      setLoadingCoordinates(true);
      
      fullAddress = [
        formData.city,
        formData.district,
        formData.neighborhood,
        formData.street,
        formData.apartmentNo ? `Apt: ${formData.apartmentNo}` : ''
      ].filter(Boolean).join(', ');

      // OSM'den koordinatları çek
      const coords = await geocodeAddress(
        formData.city,
        formData.district || undefined,
        formData.neighborhood || undefined,
        formData.street || undefined,
        formData.apartmentNo || undefined
      );

      setLoadingCoordinates(false);

      if (coords) {
        // OSM'den koordinatlar bulundu
        location = {
          lat: coords.lat,
          lng: coords.lng,
          address: fullAddress,
          city: formData.city,
          district: formData.district || undefined,
          neighborhood: formData.neighborhood || undefined,
          street: formData.street || undefined,
          apartmentNo: formData.apartmentNo || undefined
        };
      } else {
        // OSM'den bulunamadı, şehir merkez koordinatlarını kullan
        const cityData = turkishCities[formData.city];
        if (cityData) {
          location = {
            lat: cityData.lat,
            lng: cityData.lng,
            address: fullAddress,
            city: formData.city,
            district: formData.district || undefined,
            neighborhood: formData.neighborhood || undefined,
            street: formData.street || undefined,
            apartmentNo: formData.apartmentNo || undefined
          };
        } else {
          // Şehir bulunamazsa varsayılan koordinatlar (Ankara)
          location = {
            lat: 39.9334,
            lng: 32.8597,
            address: fullAddress,
            city: formData.city,
            district: formData.district || undefined,
            neighborhood: formData.neighborhood || undefined,
            street: formData.street || undefined,
            apartmentNo: formData.apartmentNo || undefined
          };
        }
      }
    }

    const newRequest: Omit<Request, 'id' | 'time' | 'status'> = {
      name: formData.name.trim(),
      type: formData.type,
      priority: formData.priority,
      location: location!,
      phone: formData.phone.trim(),
      age: formData.age ? Number(formData.age) : undefined,
      gender: formData.gender || undefined,
      notes: formData.notes.trim() || undefined
    };

    onAddRequest(newRequest);
    onClose();
  };

  const handleSelectExistingAddress = (addressId: string) => {
    const selected = uniqueAddresses.find(addr => addr.id.toString() === addressId);
    if (selected && selected.location) {
      setFormData({
        ...formData,
        selectedExistingAddress: addressId,
        city: selected.location.city || '',
        district: selected.location.district || '',
        neighborhood: selected.location.neighborhood || '',
        street: selected.location.street || '',
        apartmentNo: selected.location.apartmentNo || ''
      });
    }
  };

  // Şehir değiştiğinde ilçeleri güncelle
  useEffect(() => {
    if (formData.city && !formData.useExistingAddress) {
      const districts = getDistrictsForCity(formData.city);
      setAvailableDistricts(districts);
      // Şehir değiştiğinde ilçeyi sıfırla (eğer yeni ilçeler listesinde yoksa)
      if (districts.length > 0 && formData.district && !districts.includes(formData.district)) {
        setFormData(prev => ({ ...prev, district: '' }));
      }
    } else {
      setAvailableDistricts([]);
    }
  }, [formData.city, formData.useExistingAddress]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto relative z-[1001] transition-colors">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <UserPlus size={28} className="text-blue-600 dark:text-blue-400" />
            {t('createRequest.addRequest')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* İsim */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
              {t('createRequest.nameLabel')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                errors.name ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder={t('createRequest.namePlaceholder')}
            />
            {errors.name && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Talep Tipi ve Öncelik */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                {t('createRequest.requestType')} <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {requestTypes.map((type) => (
                  <option key={type} value={type}>
                    {t(`createRequest.${requestTypeKeys[type]}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                {t('createRequest.priority')} <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'Yüksek' | 'Orta' | 'Düşük' })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Düşük">{t('priority.low')}</option>
                <option value="Orta">{t('priority.medium')}</option>
                <option value="Yüksek">{t('priority.high')}</option>
              </select>
            </div>
          </div>

          {/* Telefon ve Yaş */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                <Phone size={18} />
                {t('createRequest.phoneLabel')} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                  errors.phone ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder={t('createRequest.phonePlaceholder')}
              />
              {errors.phone && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                <Calendar size={18} />
                {t('createRequest.ageLabel')}
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                  errors.age ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder={t('createRequest.agePlaceholder')}
                min="0"
                max="150"
              />
              {errors.age && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.age}</p>}
            </div>
          </div>

          {/* Cinsiyet */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">{t('createRequest.genderLabel')}</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('createRequest.selectOption')}</option>
              <option value="Kadın">{t('createRequest.genderFemale')}</option>
              <option value="Erkek">{t('createRequest.genderMale')}</option>
            </select>
          </div>

          {/* Adres Seçimi */}
          <div className="border-t dark:border-gray-700 pt-4">
            <div className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                id="useExistingAddress"
                checked={formData.useExistingAddress}
                onChange={(e) => setFormData({ ...formData, useExistingAddress: e.target.checked, selectedExistingAddress: '' })}
                className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
              />
              <label htmlFor="useExistingAddress" className="text-gray-700 dark:text-gray-300 font-semibold flex items-center gap-2">
                <History size={18} />
                {t('createRequest.useExistingAddress')}
              </label>
            </div>

            {formData.useExistingAddress ? (
              <div>
                <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                  {t('createRequest.selectAddress')} <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.selectedExistingAddress}
                  onChange={(e) => handleSelectExistingAddress(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                    errors.selectedExistingAddress ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  <option value="">{t('createRequest.selectAddressPlaceholder')}</option>
                  {uniqueAddresses.map((addr) => (
                    <option key={addr.id} value={addr.id.toString()}>
                      {addr.name} - {addr.address}
                    </option>
                  ))}
                </select>
                {errors.selectedExistingAddress && (
                  <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.selectedExistingAddress}</p>
                )}
                {uniqueAddresses.length === 0 && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t('createRequest.noSavedAddress')}</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Şehir ve İlçe */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                      <MapPin size={18} />
                      {t('createRequest.city')} <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value, district: '' })}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                        errors.city ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <option value="">{t('createRequest.selectCity')}</option>
                      {Object.keys(turkishCities).sort().map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    {errors.city && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.city}</p>}
                  </div>

                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                      {t('createRequest.district')}
                      {loadingDistricts && <Loader2 size={16} className="animate-spin text-blue-500 dark:text-blue-400" />}
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value, neighborhood: '' })}
                      disabled={!formData.city || (availableDistricts.length === 0 && !loadingDistricts)}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 ${
                        errors.district ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'
                      } ${!formData.city || (availableDistricts.length === 0 && !loadingDistricts) ? 'bg-gray-100 dark:bg-gray-700 cursor-not-allowed' : ''}`}
                    >
                      <option value="">
                        {!formData.city ? t('createRequest.districtSelectCityFirst') : loadingDistricts ? t('createRequest.districtLoading') : availableDistricts.length === 0 ? t('createRequest.districtNone') : t('createRequest.districtSelectOptional')}
                      </option>
                      {availableDistricts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                    {errors.district && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.district}</p>}
                    {formData.city && availableDistricts.length === 0 && !loadingDistricts && (
                      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t('createRequest.noDistrictInfo')}</p>
                    )}
                  </div>
                </div>

                {/* Mahalle ve Sokak */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                      {t('createRequest.neighborhood')}
                      {loadingNeighborhoods && <Loader2 size={16} className="animate-spin text-blue-500 dark:text-blue-400" />}
                    </label>
                    {formData.district && availableNeighborhoods.length > 0 ? (
                      <select
                        value={formData.neighborhood}
                        onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                        disabled={loadingNeighborhoods}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">
                          {loadingNeighborhoods ? t('createRequest.neighborhoodLoading') : t('createRequest.neighborhoodSelectOptional')}
                        </option>
                        {availableNeighborhoods.map((neighborhood) => (
                          <option key={neighborhood} value={neighborhood}>
                            {neighborhood}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={formData.neighborhood}
                        onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={formData.district ? t('createRequest.neighborhoodTypeOrSelect') : t('createRequest.neighborhoodSelectDistrictFirst')}
                        disabled={loadingNeighborhoods}
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">{t('createRequest.street')}</label>
                    <input
                      type="text"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t('createRequest.streetPlaceholder')}
                    />
                  </div>
                </div>

                {/* Apartman No */}
                <div>
                  <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                    <Building size={18} />
                    {t('createRequest.apartmentNo')}
                  </label>
                  <input
                    type="text"
                    value={formData.apartmentNo}
                    onChange={(e) => setFormData({ ...formData, apartmentNo: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('createRequest.apartmentPlaceholder')}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Notlar */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
              <FileText size={18} />
              {t('createRequest.notes')}
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('createRequest.notesPlaceholder')}
              rows={4}
            />
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loadingCoordinates}
              className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {loadingCoordinates ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  {t('createRequest.loadingCoordinates')}
                </>
              ) : (
                <>
                  <UserPlus size={20} />
                  {t('createRequest.createRequest')}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 rounded-lg font-semibold transition-colors"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequestForm;
