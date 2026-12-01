<div align="center">

# 🎽 Pendeteksi Atribut Seragam Sekolah

**Aplikasi web berbasis computer vision untuk mendeteksi atribut seragam sekolah: atribut (bet), dasi, dan ikat pinggang.**

<p>
  <img alt="YOLO26" src="https://img.shields.io/badge/YOLO26n-Object%20Detection-111827?style=flat-square">
  <img alt="ONNX" src="https://img.shields.io/badge/Model-ONNX-00599C?style=flat-square">
  <img alt="Python" src="https://img.shields.io/badge/Training-Python-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="Google Colab" src="https://img.shields.io/badge/Colab-Training-F9AB00?style=flat-square&logo=googlecolab&logoColor=white">
  <img alt="Roboflow" src="https://img.shields.io/badge/Dataset-Roboflow-6706CE?style=flat-square">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/Hosting-GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white">
  <img alt="License AGPL-3.0" src="https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square">
</p>

<p><em>Website statis · Inferensi di browser · Tanpa backend aplikasi</em></p>

</div>

---

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Kelas yang Dideteksi](#kelas-yang-dideteksi)
- [Tools dan Teknologi](#tools-dan-teknologi)
- [Fitur](#fitur)
- [Alur Pembuatan Proyek](#alur-pembuatan-proyek)
- [Hasil Pelatihan Model](#hasil-pelatihan-model)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan di Komputer Lokal](#menjalankan-di-komputer-lokal)
- [Publikasi dengan GitHub Pages](#publikasi-dengan-github-pages)
- [Konfigurasi](#konfigurasi)
- [Pemecahan Masalah](#pemecahan-masalah)
- [Rencana Pengembangan](#rencana-pengembangan)
- [Pembuat](#pembuat)
- [Lisensi dan Atribusi](#lisensi-dan-atribusi)

---

## Tentang Proyek

**Pendeteksi Atribut Seragam Sekolah** adalah proyek computer vision untuk mengenali kelengkapan atribut seragam siswa. Model **YOLO26n** dilatih untuk mendeteksi **3 kelas** pada gambar atau video kamera secara langsung (*real-time*).

Inferensi di aplikasi web berjalan **langsung di browser** pengguna. Gambar dan frame kamera **tidak dikirim ke server** aplikasi.

> **Tujuan:** membuat sistem sederhana yang membantu pengecekan kelengkapan atribut seragam sekolah secara otomatis, sekaligus sebagai sarana belajar object detection.

**Contoh hasil uji deteksi (webcam di Google Colab):**

![Hasil uji webcam 1](docs/uji-webcam-1.png)

---

## Kelas yang Dideteksi

Model mengenali **3 kelas**. Urutan ID di bawah diambil langsung dari `data.yaml` dataset:

| ID | Nama Kelas | Keterangan |
|:--:|---|---|
| 0 | `atribut` | Bet / badge pada seragam (misalnya bet nama dan bet di lengan) |
| 1 | `dasi` | Dasi seragam sekolah |
| 2 | `ikat pinggang` | Ikat pinggang seragam |

![Daftar kelas dari data.yaml](docs/daftar-kelas.png)

---

## Tools dan Teknologi

| Tools | Fungsi dalam proyek |
|---|---|
| [Roboflow](https://roboflow.com/) | Mengumpulkan, memberi label (*annotate*), dan mengekspor dataset |
| [Google Colab](https://colab.research.google.com/) | Tempat melatih model dengan GPU (Tesla T4) |
| [Python](https://www.python.org/) | Bahasa pemrograman untuk pelatihan, validasi, dan ekspor model |
| [Ultralytics YOLO26](https://docs.ultralytics.com/models/yolo26/) | Arsitektur model object detection |
| [ONNX](https://onnx.ai/) | Format model yang dimuat oleh browser |
| [`@ultralytics/yolo`](https://github.com/ultralytics/inference/tree/main/web) | Library browser untuk menjalankan model dan menggambar anotasi |
| HTML, CSS, JavaScript | Tampilan dan logika aplikasi web |
| WebGPU / WebAssembly | Akselerasi inferensi di browser (WASM sebagai cadangan) |
| [GitHub](https://github.com/) | Penyimpanan kode dan version control |
| GitHub Pages + Actions | Hosting dan deployment otomatis |
| [Markdown Guide](https://www.markdownguide.org/cheat-sheet/) | Referensi penulisan dokumentasi ini |

---

## Fitur

- [x] Deteksi atribut seragam lewat **webcam** secara langsung
- [x] Pilih kamera depan atau belakang
- [x] Uji deteksi dari **gambar** di perangkat
- [x] Mengatur **confidence threshold**
- [x] Menampilkan bounding box, nama kelas, dan nilai confidence
- [x] Panel daftar deteksi
- [x] Indikator waktu inferensi dan FPS
- [x] Tampilan responsif (desktop, tablet, ponsel)

---

## Alur Pembuatan Proyek

```text
Kumpulkan foto → Anotasi di Roboflow → Latih di Colab → Validasi → Ekspor ONNX → Pasang di web → Deploy GitHub Pages
```

### 1. Dataset (Roboflow)

Foto dikumpulkan, diberi label di Roboflow (project **Deteksi-Atribut-Seragam**, tipe *Object Detection*), lalu versi dataset diekspor dalam format YOLO (`yolov8`) dan diunduh ke Colab.

| Informasi dataset | Nilai |
|---|---|
| Project Roboflow | Deteksi-Atribut-Seragam |
| Versi yang dipakai | Versi 2 (format `yolov8`) |
| Gambar asli di Roboflow | 600 gambar |
| Hasil versi 2 | 1.436 gambar  |
| Train / Valid / Test | 1.256 / 90 / 90 |
| Jumlah kelas | 3 (`atribut`, `dasi`, `ikat pinggang`) |

![Dataset di Roboflow](docs/dataset-roboflow.png)

**Audit jumlah data** (dihitung dengan Python di Colab):

![Audit jumlah data](docs/audit-data.png)

**Pemeriksaan label.** Sampel gambar divisualisasikan bersama labelnya di Colab untuk memeriksa apakah kotak label sesuai dengan objek:

![Pemeriksaan label](docs/cek-label.png)


### 2. Pelatihan model (Google Colab + Python)

Pelatihan dilakukan di Google Colab dengan GPU **Tesla T4**:

```python
# Instal library
!pip install -q ultralytics roboflow

# Unduh dataset dari Roboflow
from roboflow import Roboflow
rf = Roboflow(api_key="API_KEY_cecan")          
project = rf.workspace("cecans_WORKSPACE").project("deteksi-atribut-seragam")
dataset = project.version(2).download("yolov8")

# Latih model
from ultralytics import YOLO
model = YOLO("yolo26n.pt")
model.train(
    data=f"{dataset.location}/data.yaml",
    epochs=25,
    imgsz=640,
    name="deteksi-atribut-seragam",
)

# Validasi
model.val()

# Ekspor untuk browser (ONNX); TFLite untuk perangkat mobile (opsional)
model.export(format="onnx")
model.export(format="tflite")
```

| Parameter pelatihan | Nilai |
|---|---|
| Model dasar | `yolo26n.pt` (nano) |
| Epoch | 25 (selesai dalam ± 0,079 jam) |
| Ukuran gambar (`imgsz`) | 640 |
| GPU | Tesla T4 (Google Colab) |
| Versi Ultralytics | 8.4.215 |
| Ukuran model | 121 layer, 2.390.221 parameter, 5,4 GFLOPs |
| Ukuran `best.pt` | 5,5 MB |

### 3. Ekspor model

| Format | Ukuran | Kegunaan |
|---|---|---|
| `best.pt` | 5,5 MB | Model PyTorch hasil pelatihan |
| `best.onnx` | — | **Dipakai aplikasi web di browser** |
| `best.tflite` | 9,4 MB | Cadangan untuk perangkat mobile / edge |

![Ekspor model ke TFLite](docs/ekspor-tflite.png)

### 4. Pasang model ke aplikasi web


## Hasil Pelatihan Model

Hasil validasi pada `best.pt` (53 gambar validasi, 360 instance):

| Kelas | Gambar | Instance | Precision | Recall | mAP50 | mAP50-95 |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| atribut | 47 | 164 | 0,651 | 0,530 | 0,543 | 0,303 |
| dasi | 42 | 110 | 0,839 | 0,855 | 0,903 | 0,531 |
| ikat pinggang | 35 | 86 | 0,763 | 0,599 | 0,702 | 0,346 |
| **Semua kelas** | 53 | 360 | **0,751** | **0,662** | **0,716** | **0,393** |

Kecepatan di Colab (Tesla T4): 0,2 ms preprocess, 17,7 ms inferensi, 1,0 ms postprocess per gambar. Kecepatan di browser akan berbeda tergantung perangkat.

![Hasil validasi](docs/hasil-validasi.png)

### Analisis

- **Dasi** paling baik dideteksi (mAP50 0,903; precision dan recall di atas 0,83).
- **Atribut** paling lemah (mAP50 0,543; recall 0,530), artinya banyak atribut yang belum terdeteksi. Kemungkinan penyebabnya: objek kecil dan bentuknya beragam, serta pelatihan baru 25 epoch. *(Ini dugaan; ujilah dengan menambah data/epoch.)*
- **Ikat pinggang** berada di tengah (mAP50 0,702) dan jumlah instance-nya paling sedikit di set validasi (86).
- Jumlah instance antar kelas cukup berdekatan tetapi tidak sama persis (164 / 110 / 86).

### Uji webcam di Colab

Confidence pada uji ini berkisar sekitar 0,38 sampai 0,81. Hasil lebih rendah muncul ketika dua siswa berada dekat di satu frame.

![Hasil uji webcam 2](docs/uji-webcam-2.png)

---

## Struktur Proyek

```text
.
├── .github/
│   └── workflows/
│       └── pages.yml       # Workflow deployment GitHub Pages
├── models/
│   ├── .gitkeep
│   └── seragam.onnx        # Model hasil pelatihan (3 kelas)
├── docs/                   # Gambar dokumentasi (screenshot hasil)
├── app.js                  # Pemuatan model, inferensi, dan logika UI
├── index.html              # Struktur halaman dan import map
├── style.css               # Layout responsif dan gaya visual
├── LICENSE                 # GNU Affero General Public License v3.0
└── README.md               # Dokumentasi proyek
```

---

## Menjalankan di Komputer Lokal

Akses kamera memerlukan konteks aman, yaitu **`localhost`** atau **HTTPS**. Membuka `index.html` langsung dengan `file://` dapat gagal.

```bash
git clone https://github.com/cecanai-max/deteksi-atribut-seragam-studio.git
cd <deteksi-atribut-seragam-studio>
python -m http.server 8000
```


## Publikasi dengan GitHub Pages

1. Pastikan file model sudah ada di `models/` dan semua file sudah di-*commit*.
2. *Push* ke branch `main`.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, atur **Source** ke **GitHub Actions**.
5. Buka tab **Actions** dan tunggu workflow **Deploy static site to GitHub Pages** selesai.
6. Buka URL yang muncul, biasanya:

```text
https://<cecanai-max>.github.io/<deteksi-atribut-seragam-studio>/
```

🔗 **Demo:** `https://<username-kamu>.github.io/<nama-repository>/` *(ganti dengan link kamu)*

---

## Konfigurasi

Pengaturan utama ada di bagian atas `app.js`:

```js
const CONFIG = Object.freeze({
  defaultModelPath: "models/seragam.onnx",
  defaultConfidence: 0.25,
  annotation: {
    lineWidth: 3,
    font: "600 14px Manrope, sans-serif",
    labels: true,
    keypoints: true,
  },
});
```

| Yang ingin diubah | Lokasi |
|---|---|
| Nama file model | `CONFIG.defaultModelPath` di `app.js` |
| Confidence threshold awal | `CONFIG.defaultConfidence` di `app.js` |
| Tampilan box dan label | `CONFIG.annotation` di `app.js` |
| Warna dan layout | `style.css` |
| Judul dan teks antarmuka | `index.html` |
| Daftar hasil deteksi | `updateDetections()` di `app.js` |

---

## Pemecahan Masalah

| Masalah | Yang perlu diperiksa |
|---|---|
| Model gagal dimuat / `404` | Nama file dan folder harus sama persis dengan `defaultModelPath` (case-sensitive), dan file sudah di-push. |
| Model jalan di lokal tapi gagal di Pages | Pastikan path relatif dan file `.onnx` ikut ter-commit. |
| Kamera tidak bisa dibuka | Gunakan HTTPS atau `localhost`, izinkan akses kamera, tutup aplikasi lain yang memakai kamera. |
| WebGPU tidak tersedia | Normal di beberapa perangkat; aplikasi otomatis memakai WASM/CPU, tapi lebih lambat. |
| Halaman kosong | Buka developer console browser dan cek koneksi internet (library dimuat dari `esm.sh`). |
| Deteksi lambat | Gunakan model `n` (nano), tutup tab lain, atau gunakan perangkat dengan WebGPU. |
| File ONNX kustom gagal dimuat | Pastikan hasil ekspor Ultralytics yang kompatibel (dokumentasi browser menyebut Ultralytics **8.4.142 atau lebih baru**). |
| Atribut sering tidak terdeteksi | Turunkan confidence threshold, tambah variasi foto atribut, periksa label, dan latih dengan epoch lebih banyak. |

---

## Rencana Pengembangan

1. Menambah data dan epoch untuk meningkatkan akurasi kelas `atribut` dan `ikat pinggang`.
2. Menambahkan status otomatis **"Atribut Lengkap / Tidak Lengkap"**.
3. Memecah kelas `atribut` menjadi jenis bet yang lebih spesifik (bet nama, bet lokasi, dll).
4. Menyimpan riwayat hasil deteksi.

---

## Pembuat

| | |
|---|---|
| **Nama Kelompok** | `Kelompok Cecan`  |
| **Kelas / Jurusan** | `XI REKAYASA PERANGKAT LUNAK 1` |
| **Sekolah** | `SMK PERTIWI KUNINGAN`  |
| **GitHub** | [@cecanai-max](https://github.com/cecanai-max) |

---

## Lisensi dan Atribusi

Repository ini menggunakan lisensi **GNU Affero General Public License v3.0 (AGPL-3.0)**. Lihat file [`LICENSE`](./LICENSE) untuk teks lengkapnya.

Proyek ini memakai ekosistem Ultralytics YOLO, yang secara default dilisensikan AGPL-3.0 (tersedia lisensi Enterprise untuk kebutuhan lain). Pastikan seluruh proyek didistribusikan sesuai ketentuan tersebut.

Dibangun dari template *YOLO26 Studio* dan memakai komponen pihak ketiga yang tetap mengikuti lisensinya masing-masing:

- [Ultralytics](https://www.ultralytics.com/license)
- [Paket inferensi browser Ultralytics](https://github.com/ultralytics/inference/tree/main/web)
- [ONNX](https://onnx.ai/)
- [Roboflow](https://roboflow.com/) *(dataset, tunduk pada lisensi dataset masing-masing)*
- [Google Fonts](https://fonts.google.com/) — Manrope dan DM Mono

Dokumentasi ini dibuat untuk tujuan pendidikan dan bukan nasihat hukum.

---

<div align="center">

**Dibuat untuk belajar dan bereksperimen dengan computer vision.**

[⬆️ Kembali ke atas](#pendeteksi-atribut-seragam-sekolah)

</div>
