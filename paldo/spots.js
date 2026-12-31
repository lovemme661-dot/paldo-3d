// 지도 위 자리, 모형 이름표 자리, 진짜 사진(위키미디어 공용)
const MAPW = 2400, MAPH = 1920;
const SPOTS = {"ganwol": [0.1861, 0.3627, 0.1861, 0.3627], "jeongnim": [0.2512, 0.4061, 0.2512, 0.4061], "palace": [0.267, 0.2034, 0.267, 0.2034], "hwaseong": [0.2688, 0.2949, 0.2688, 0.2949], "ulsan": [0.4327, 0.142, 0.4327, 0.142], "daegwal": [0.4702, 0.2213, 0.4702, 0.2213], "dodam": [0.4192, 0.3091, 0.4192, 0.3091], "jeonju": [0.2486, 0.4982, 0.2486, 0.4982], "maisan": [0.3215, 0.4922, 0.3215, 0.4922], "boseong": [0.2424, 0.6703, 0.2424, 0.6703], "suncheon": [0.3106, 0.6349, 0.3106, 0.6349], "cheomseong": [0.5212, 0.4824, 0.5212, 0.4824], "dokdo": [0.822, 0.2756, 0.822, 0.2756], "gwangan": [0.5107, 0.5934, 0.5107, 0.5934], "geobuk": [0.4204, 0.6453, 0.4204, 0.6453], "seongsan": [0.2124, 0.9009, 0.2124, 0.9009]};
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
