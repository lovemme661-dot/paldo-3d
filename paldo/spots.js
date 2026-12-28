// 지도 위 자리, 모형 이름표 자리, 진짜 사진(위키미디어 공용)
const MAPW = 2400, MAPH = 1920, SWAY = false;
const SPOTS = {"ganwol": [0.1861, 0.3627], "jeongnim": [0.2512, 0.4061], "palace": [0.267, 0.2034], "hwaseong": [0.2688, 0.2949], "ulsan": [0.4327, 0.142], "daegwal": [0.4702, 0.2213], "dodam": [0.4192, 0.3091], "jeonju": [0.2486, 0.4982], "maisan": [0.3215, 0.4922], "boseong": [0.2424, 0.6703], "suncheon": [0.3106, 0.6349], "cheomseong": [0.5212, 0.4824], "dokdo": [0.822, 0.2756], "gwangan": [0.5107, 0.5934], "geobuk": [0.4204, 0.6453], "seongsan": [0.2124, 0.9009]};
const PINS = {"ganwol": {"hall": [0.4825, 0.3234], "path": [0.7575, 0.6233], "bell": [0.344, 0.3835], "sea": [0.4624, 0.659]}, "jeongnim": {"top": [0.5031, 0.225], "body": [0.5359, 0.5088], "hall": [0.6809, 0.3428], "pond": [0.5372, 0.7013]}, "palace": {"hall": [0.5093, 0.2098], "deck": [0.6048, 0.5808], "rank": [0.331, 0.6435], "mount": [0.5905, 0.1463]}, "hwaseong": {"gate": [0.5294, 0.222], "ong": [0.3513, 0.4846], "wall": [0.7743, 0.4587], "arch": [0.4856, 0.5837]}, "ulsan": {"rock": [0.601, 0.07], "shake": [0.2729, 0.4024], "temple": [0.5173, 0.4806], "maple": [0.6811, 0.5381]}, "daegwal": {"wind": [0.6676, 0.2313], "sheep": [0.3721, 0.5311], "hill": [0.4111, 0.4045], "barn": [0.6389, 0.561]}, "dodam": {"jang": [0.4568, 0.2556], "pav": [0.5801, 0.3423], "sons": [0.7361, 0.4903], "boat": [0.3908, 0.5561]}, "jeonju": {"roof": [0.3474, 0.3795], "church": [0.6958, 0.2329], "street": [0.4327, 0.5365], "people": [0.5323, 0.5358]}, "maisan": {"male": [0.6787, 0.1736], "female": [0.4387, 0.119], "tap": [0.4721, 0.4071], "hole": [0.6354, 0.3787]}, "boseong": {"field": [0.469, 0.2802], "cedar": [0.58, 0.3025], "person": [0.3756, 0.4866], "house": [0.6553, 0.5343]}, "suncheon": {"river": [0.5367, 0.6077], "reed": [0.329, 0.6186], "crane": [0.6488, 0.5199], "deck": [0.3318, 0.5285]}, "cheomseong": {"top": [0.4936, 0.2299], "win": [0.4676, 0.4069], "tomb": [0.3821, 0.2876], "pink": [0.1947, 0.5501]}, "dokdo": {"seo": [0.383, 0.1622], "dong": [0.5451, 0.4836], "light": [0.6813, 0.3118], "gull": [0.4472, 0.3847]}, "gwangan": {"tower": [0.6628, 0.1901], "deck": [0.5062, 0.4135], "beach": [0.3251, 0.6018], "city": [0.398, 0.0912]}, "geobuk": {"head": [0.6417, 0.4754], "back": [0.443, 0.439], "cannon": [0.4751, 0.5628], "town": [0.5273, 0.323]}, "seongsan": {"crater": [0.5976, 0.3134], "hareu": [0.4874, 0.519], "flower": [0.3133, 0.5951], "diver": [0.2831, 0.4649]}};
const PHOTO = {
 "palace": [
  "Front view of the Imperial Throne Hall Geunjeongjeon at Gyeongbokgung Palace with blue sky in Seoul.jpg",
  "Basile Morin",
  "CC BY-SA 4.0"
 ],
 "hwaseong": [
  "Hwaseong.Fortress-Janganmun.01.jpg",
  "d'n'c",
  "CC BY-SA 2.0"
 ],
 "ulsan": [
  "Seoraksan National Park panorama 3.jpg",
  "kallerna",
  "CC BY-SA 4.0"
 ],
 "dodam": [
  "Korea-Danyang-Dodamsambong 3099-07.JPG",
  "Steve46814",
  "CC BY-SA 3.0"
 ],
 "ganwol": [
  "제3경 간월암.jpg",
  "서산시",
  "CC BY-SA 4.0"
 ],
 "jeongnim": [
  "정림사지 오층석탑 전경.jpg",
  "문화재청",
  "공공누리 1유형"
 ],
 "jeonju": [
  "Jeonju Hanok Maeul 02.jpg",
  "Bernard Gagnon",
  "CC0"
 ],
 "maisan": [
  "Maisan.jpg",
  "Joachim Dirauf",
  "CC BY 3.0"
 ],
 "boseong": [
  "Boseong - Boseong3018.jpg",
  "lumoplank",
  "CC0"
 ],
 "suncheon": [
  "Suncheon Ecological Bay- 순천만습지.jpg",
  "Joycekim77",
  "CC BY-SA 3.0"
 ],
 "cheomseong": [
  "Cheomseongdae Observatory under blue sky in Gyeongju South Korea.jpg",
  "Basile Morin",
  "CC BY-SA 4.0"
 ],
 "dokdo": [
  "Dokdo Photo.jpg",
  "Rachouette",
  "CC BY-SA 3.0",
  500
 ],
 "gwangan": [
  "Gwangan Bridge1.jpg",
  "Glabb",
  "공개 저작물"
 ],
 "geobuk": [
  "Korea-Tongyeong Port-Turtle ship replica-03.jpg",
  "Junho Jung",
  "CC BY-SA 3.0"
 ],
 "seongsan": [
  "Seongsan Ilchulbong from the air.jpg",
  "한국문화홍보서비스(Korea.net)",
  "CC BY-SA 2.0"
 ]
};
