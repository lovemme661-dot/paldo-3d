// 지도 위 번호 자리와 진짜 자리, 모형 이름표 자리, 움직임, 진짜 사진(위키미디어 공용)
const MAPW = 2000, MAPH = 1600;
const SPOTS = {"amsa": [0.8114, 0.5043, 0.8114, 0.5043], "jongmyo": [0.5961, 0.3819, 0.5098, 0.4614], "sungnye": [0.3915, 0.5132, 0.4686, 0.5059], "bosin": [0.536, 0.4594, 0.487, 0.4757], "buyong": [0.5121, 0.3562, 0.5054, 0.4377], "dongnim": [0.3665, 0.4102, 0.4342, 0.4681], "myeong": [0.4763, 0.5383, 0.4951, 0.4958], "gwangjang": [0.5604, 0.5642, 0.5221, 0.4751], "seoulyeok": [0.4161, 0.617, 0.4606, 0.5188], "isunsin": [0.427, 0.3307, 0.4725, 0.4723], "gukhoe": [0.3246, 0.5851, 0.3312, 0.5933], "namsan": [0.4998, 0.6422, 0.497, 0.533], "yuksam": [0.3497, 0.6899, 0.3889, 0.6318], "olym": [0.8102, 0.6265, 0.7841, 0.6401], "worldcup": [0.2975, 0.4804, 0.2975, 0.4805], "cheong": [0.4517, 0.435, 0.4824, 0.4784], "banpo": [0.5842, 0.671, 0.5146, 0.6472], "ddp": [0.6212, 0.4863, 0.5439, 0.486], "lotte": [0.7296, 0.6685, 0.7557, 0.6549], "bukhan": [0.4758, 0.2173, 0.4758, 0.2173]};
const PINS = {"amsa": {"hut": [0.5038, 0.3207], "pot": [0.5288, 0.5332], "fire": [0.4697, 0.5285]}, "jongmyo": {"hall": [0.5483, 0.3509], "dance": [0.4939, 0.5132], "path": [0.4132, 0.5904]}, "sungnye": {"roof": [0.5178, 0.2601], "sign": [0.506, 0.2997], "arch": [0.5, 0.5081]}, "bosin": {"bell": [0.5188, 0.4044], "roof": [0.4909, 0.2647], "sign": [0.4632, 0.3897]}, "buyong": {"pond": [0.4961, 0.5747], "pav": [0.2868, 0.4907], "lib": [0.6129, 0.2464]}, "dongnim": {"arch": [0.4936, 0.3579], "name": [0.4904, 0.3085], "pil": [0.4901, 0.5107]}, "myeong": {"spire": [0.478, 0.2103], "win": [0.4621, 0.4936], "wall": [0.6213, 0.4906]}, "gwangjang": {"sign": [0.3997, 0.3212], "food": [0.3245, 0.538], "roof": [0.5126, 0.2581]}, "seoulyeok": {"dome": [0.525, 0.2173], "clock": [0.4937, 0.4417], "train": [0.3713, 0.6028]}, "isunsin": {"statue": [0.5253, 0.2259], "ship": [0.4902, 0.562], "water": [0.4498, 0.6432]}, "gukhoe": {"dome": [0.5401, 0.2116], "col": [0.6455, 0.4257], "fount": [0.4219, 0.5532]}, "namsan": {"deck": [0.4978, 0.265], "cable": [0.5393, 0.5352], "pav": [0.5372, 0.4677]}, "yuksam": {"gold": [0.5617, 0.2301], "boat": [0.3987, 0.6596], "cherry": [0.403, 0.536]}, "olym": {"wing": [0.6358, 0.2904], "fire": [0.4878, 0.4783], "mask": [0.3432, 0.5018]}, "worldcup": {"roof": [0.3504, 0.2102], "pitch": [0.5085, 0.5544], "crowd": [0.6727, 0.4123]}, "cheong": {"stone": [0.4526, 0.6253], "bridge": [0.5327, 0.4694], "wall": [0.3455, 0.5384]}, "banpo": {"water": [0.4191, 0.4637], "low": [0.6549, 0.5428], "deck": [0.7116, 0.4402]}, "ddp": {"skin": [0.6388, 0.5479], "gate": [0.2088, 0.5625], "roof": [0.4906, 0.3979]}, "lotte": {"top": [0.5394, 0.1165], "duck": [0.4653, 0.7118], "low": [0.6181, 0.5898]}, "bukhan": {"insu": [0.5855, 0.3545], "peak": [0.4696, 0.241], "wall": [0.3373, 0.5711]}};
const CLIPS = {"amsa": {"n": 20, "box": [0.44327, 0.28205, 0.59231, 0.61154], "xf": 1, "v": 1}, "jongmyo": {"n": 20, "box": [0.25, 0.40513, 0.70962, 0.62692], "xf": 1, "v": 1}, "sungnye": {"n": 20, "box": [0.30288, 0.44615, 0.72692, 0.7859], "xf": 1, "v": 1}, "bosin": {"n": 24, "full": 1, "once": true, "hit": 0.5}, "buyong": {"n": 20, "box": [0.33558, 0.28077, 0.74327, 0.7], "xf": 1, "v": 1}, "dongnim": {"n": 20, "box": [0.26442, 0.29872, 0.86442, 0.68333], "xf": 1, "v": 1}, "myeong": {"n": 20, "box": [0.32308, 0.19103, 0.79615, 0.79487], "xf": 1, "v": 1}, "gwangjang": {"n": 20, "box": [0.28846, 0.18974, 0.77596, 0.77179], "xf": 1, "v": 1}, "seoulyeok": {"n": 32, "box": [0.03654, 0.3859, 0.8125, 0.77051], "xf": 0, "v": 1}, "isunsin": {"n": 20, "box": [0.15962, 0.44615, 0.81538, 0.78205], "xf": 1, "v": 1}, "gukhoe": {"n": 20, "box": [0.1625, 0.40769, 0.83654, 0.66154], "xf": 1, "v": 1}, "namsan": {"n": 40, "box": [0.43942, 0.42308, 0.62115, 0.73718], "xf": 1, "v": 1}, "yuksam": {"n": 24, "box": [0.26635, 0.47821, 0.77115, 0.80641], "xf": 1, "v": 1}, "olym": {"n": 20, "box": [0.22404, 0.4, 0.81923, 0.69103], "xf": 1, "v": 1}, "worldcup": {"n": 24, "box": [0.22212, 0.18333, 0.78558, 0.60897], "xf": 1, "v": 1}, "cheong": {"n": 24, "box": [0.12885, 0.37821, 0.78654, 0.81538], "xf": 1, "v": 1}, "banpo": {"n": 24, "box": [0.15481, 0.30256, 0.88846, 0.7141], "xf": 1, "v": 1}, "ddp": {"n": 20, "box": [0.12885, 0.58205, 0.7125, 0.78205], "xf": 1, "v": 1}, "lotte": {"n": 24, "box": [0.28558, 0.15385, 0.73173, 0.80128], "xf": 1, "v": 1}, "bukhan": {"n": 24, "box": [0.13269, 0.08462, 0.88558, 0.76282], "xf": 1, "v": 1}, "namsan_n": {"n": 4, "box": [0.44625, 0.26333, 0.61, 0.51833], "xf": 1}, "banpo_n": {"n": 24, "box": [0.1625, 0.30256, 0.89135, 0.7141], "xf": 1, "v": 1}, "ddp_n": {"n": 20, "box": [0.12981, 0.36282, 0.8875, 0.77308], "xf": 1, "v": 1}, "gukhoe_n": {"n": 20, "box": [0.1625, 0.40769, 0.83654, 0.66026], "xf": 1, "v": 1}};
const PHOTO = {
 "sungnye": [
  "Sungnyemun Gate, front, 2013.jpg",
  "DoulosCore",
  "CC BY-SA 3.0"
 ],
 "namsan": [
  "Seoul Aerial Shot 08.jpg",
  "Republic of Korea",
  "CC BY-SA 2.0"
 ],
 "lotte": [
  "Lotte World Tower near Cheongdam Bridge.jpg",
  "Ox1997cow",
  "CC BY 3.0"
 ],
 "gukhoe": [
  "Korea-Seoul-Yeouido-National Assembly Building-07.jpg",
  "Alain Seguin",
  "CC BY-SA 3.0"
 ],
 "ddp": [
  "Dongdaemun Design Plaza at night, Seoul, Korea.jpg",
  "Eugene Lim",
  "CC BY 2.0"
 ],
 "cheong": [
  "Korea-Seoul-Cheonggyecheon-2008-01.jpg",
  "stari4ek",
  "CC BY-SA 2.0"
 ],
 "isunsin": [
  "Yi Sun-sin statue and 12.23 Fountain.JPG",
  "Michaela den",
  "CC BY-SA 3.0"
 ],
 "buyong": [
  "Changdeokgung Buyongji in 2026.jpg",
  "Sadopaul",
  "CC BY-SA 4.0"
 ],
 "jongmyo": [
  "Jeongjeon, Jongmyo (Summer, 2013).jpg",
  "문화재청",
  "공공누리 1유형"
 ],
 "bosin": [
  "Bosingak(20240413).jpg",
  "YellowTurtle9",
  "CC BY-SA 4.0"
 ],
 "myeong": [
  "Myeongdong Cathedral 2022-09-10.jpg",
  "RonanHoogmoed",
  "CC BY-SA 4.0"
 ],
 "gwangjang": [
  "Gwangjang Market, Seoul 01.jpg",
  "Bgag",
  "CC0"
 ],
 "dongnim": [
  "독립문 정면 (2020).jpg",
  "문화재청",
  "공공누리 1유형"
 ],
 "seoulyeok": [
  "Old-Seoul-station-20181122-072336.jpg",
  "LERK",
  "CC BY-SA 4.0"
 ],
 "banpo": [
  "Banpo Bridge Moonlight Rainbow Fountain at night - 2023-08-14.jpg",
  "Wvdp",
  "CC0"
 ],
 "worldcup": [
  "서울월드컵경기장.jpg",
  "Dan820526",
  "CC BY-SA 4.0"
 ],
 "amsa": [
  "Korea-Seoul-Amsadong-Neolithic.age-01.jpg",
  "Jtm71",
  "CC BY-SA 2.0 KR"
 ],
 "bukhan": [
  "Insubong Peak of Bukhansan in spring in Korea.jpg",
  "Jo Hanshin",
  "CC0"
 ],
 "yuksam": [
  "63 Building.jpg",
  "Sebastian Hoering",
  "CC BY-SA 4.0"
 ],
 "olym": [
  "Olympic Park Seoul 2005.jpg",
  "M.Öcalan",
  "CC0"
 ]
};
