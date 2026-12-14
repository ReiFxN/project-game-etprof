/* ============================================================================
   debat-tambahan.js — ronde lanjutan lawan debat cerita.

   Berkas ini hanya berisi tambahan ronde, bukan menggantikan debate-data.js.
   Kunci mengikuti id lawan di debate-data.js:
   '1'      -> Jeffri Nirdaya (sudah 3 ronde, butuh 2 tambahan)
   '2'..'13'-> masing-masing 3 ronde tambahan
   tutorial -> Hussain Alkar (latihan), 3 ronde tambahan

   Tiap ronde memakai bentuk yang sama: { statement, press, choices }.
   Tiga ronde tambahan bergerak dari memperdalam keberatan, langkah konkret,
   lalu komitmen yang bisa diukur. Dimuat setelah debate-data.js.
   ========================================================================== */
(function () {
  'use strict';

  window.GALAGAK_DEBAT_TAMBAHAN = {
    /* ---------------------------------------------------------------- TUTORIAL */
    tutorial: [
      {
        statement: [
          'Bahkan kalau saya mau, fasilitas kampus tidak mendukung.',
          'Tempat sampah di lorong tercampur semua. Jadi memilah pun percuma.'
        ],
        press: {
          text: 'Apa yang membuat Pak Hussain merasa usahanya akan sia-sia di kampus?',
          hint: 'Jangan berdebat soal fasilitas. Akui kendalanya, lalu tawarkan satu langkah yang tetap jalan meski fasilitas belum ada.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Kalau tempat sampahnya tercampur, mulai dari yang tidak butuh izin: bawa botol sendiri, tolak cup sekali pakai di ruang dosen. Itu tidak bergantung pada fasilitas.',
            trust: 22,
            care: 24,
            reply: [
              'Kalau tempat sampahnya tercampur, mulai dari yang tidak butuh izin.',
              'Bawa botol sendiri, tolak cup sekali pakai di ruang dosen. Itu tidak bergantung pada fasilitas siapa pun.'
            ],
            reaction: [
              'Hm. Kamu tidak menunggu fasilitas sempurna.',
              'Tapi tetap terasa kecil sekali.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin Bapak bisa mencatat dulu di mana sampah paling menumpuk, supaya nanti bisa diusulkan.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin Bapak bisa mencatat dulu di mana sampah paling menumpuk, supaya nanti bisa diusulkan.'
            ],
            reaction: [
              'Mencatat bisa. Tapi catatan tanpa tindakan hanya jadi arsip.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau fasilitasnya buruk, ya memang tidak ada gunanya.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau fasilitasnya buruk, ya memang tidak ada gunanya.'
            ],
            reaction: [
              'Justru itu yang saya tunggu. Kamu menyerah lebih cepat dari saya.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik, misalkan saya bawa botol sendiri. Lalu apa?',
          'Saya cuma satu dari sekian dosen. Jangan-jangan ini hanya membuat saya terlihat aneh.'
        ],
        press: {
          text: 'Langkah seperti apa yang tidak membuat Pak Hussain merasa aneh di ruang dosen?',
          hint: 'Buat langkahnya wajar dan kecil. Ajak satu orang lain supaya tidak terasa sendirian.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Mulai dari yang sudah biasa: isi ulang botol di dispenser, ajak satu kolega. Dua orang tidak terlihat aneh, itu terlihat seperti kebiasaan baru.',
            trust: 24,
            care: 26,
            reply: [
              'Mulai dari yang sudah biasa: isi ulang botol di dispenser, ajak satu kolega.',
              'Dua orang tidak terlihat aneh. Itu terlihat seperti kebiasaan baru.'
            ],
            reaction: [
              'Satu kolega. Itu masih mungkin.',
              'Saya tahu satu orang yang mungkin mau ikut.'
            ]
          },
          {
            quality: 'okay',
            text: 'Tidak apa-apa terlihat aneh sedikit, Pak. Nanti jadi biasa.',
            trust: 12,
            care: 10,
            reply: [
              'Tidak apa-apa terlihat aneh sedikit, Pak. Nanti jadi biasa.'
            ],
            reaction: [
              'Mudah bagi kamu mengatakan itu. Kamu tidak yang duduk di ruang dosen.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau Bapak malu, ya jangan.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau Bapak malu, ya jangan.'
            ],
            reaction: [
              'Kamu memanggil saya untuk berubah, lalu membiarkan saya malu sendiri.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu pintar bicara. Tapi saya sudah sering mendengar janji seperti ini.',
          'Bagaimana saya tahu ini bukan sekadar obrolan sore yang menguap besok?'
        ],
        press: {
          text: 'Bukti seperti apa yang bisa Pak Hussain pegang minggu ini?',
          hint: 'Beri komitmen kecil, terukur, dan bisa dicek orang lain. Jangan menjanjikan yang besar.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Satu minggu, Pak: bawa botol tiap hari, catat berapa cup yang tidak terpakai. Kalau angkanya nol, saya yang salah. Kalau ada, itu bukti pertama.',
            trust: 26,
            care: 28,
            reply: [
              'Satu minggu, Pak: bawa botol tiap hari, catat berapa cup yang tidak terpakai.',
              'Kalau angkanya nol, saya yang salah. Kalau ada, itu bukti pertama.'
            ],
            reaction: [
              'Hm. Itu bisa saya periksa sendiri.',
              'Baiklah. Saya akan coba, dan kita lihat angkanya.'
            ]
          },
          {
            quality: 'okay',
            text: 'Kita lihat saja nanti, Pak.',
            trust: 10,
            care: 8,
            reply: [
              'Kita lihat saja nanti, Pak.'
            ],
            reaction: [
              'Nanti itu bukan jawaban. Tapi setidaknya kamu tidak memaksa.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau Bapak tidak percaya, terserah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau Bapak tidak percaya, terserah.'
            ],
            reaction: [
              'Dan di situ obrolan ini berakhir. Kamu yang mengakhirinya.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 1. JEFFRI NIRDAYA */
    '1': [
      {
        statement: [
          'Kamu tahu apa yang paling membuat saya muak?',
          'Atasan minta hemat, tapi AC ruang rapat tetap dingin padahal kosong.',
          'Saya yang disuruh jaga, tapi saya juga yang dibilang sok tahu kalau menegur.'
        ],
        press: {
          text: 'Kalau aturan dari atas tidak mendukung, apa yang masih bisa Bapak lakukan?',
          hint: 'Akui posisinya lemah di kantor. Cari langkah yang tidak membuatnya melawan atasan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Bapak tidak perlu melawan atasan. Cukup catat: ruang rapat kosong, AC nyala, jam berapa. Data kecil itu yang bisa Bapak bawa ke rapat, bukan tuduhan.',
            trust: 22,
            care: 24,
            reply: [
              'Bapak tidak perlu melawan atasan.',
              'Cukup catat: ruang rapat kosong, AC nyala, jam berapa. Data kecil itu yang bisa Bapak bawa ke rapat, bukan tuduhan.'
            ],
            reaction: [
              'Catatan. Itu tidak membuat saya berkelahi dengan siapa pun.',
              'Tapi saya tetap yang harus menulisnya.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin Bapak bisa mengingatkan sekali saja, pelan-pelan.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin Bapak bisa mengingatkan sekali saja, pelan-pelan.'
            ],
            reaction: [
              'Sudah pernah. Jawabannya selalu sama: nanti kita bahas.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau atasan tidak peduli, buat apa Bapak repot?',
            trust: -8,
            care: 0,
            reply: [
              'Kalau atasan tidak peduli, buat apa Bapak repot?'
            ],
            reaction: [
              'Nah, itu yang saya katakan sejak tadi. Kamu baru paham sekarang.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik, saya catat. Tapi saya sudah pernah bawa usulan, dan tidak didengar.',
          'Apa bedanya kali ini?'
        ],
        press: {
          text: 'Apa yang membuat usulan Bapak kali ini berbeda?',
          hint: 'Buat usulannya kecil, ada angkanya, dan ada orang lain yang ikut mendukung.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Bedanya, kali ini Bapak bawa angka dan satu rekan yang ikut tanda tangan. Usulan yang punya angka dan dua nama lebih sulit diabaikan.',
            trust: 26,
            care: 28,
            reply: [
              'Bedanya, kali ini Bapak bawa angka dan satu rekan yang ikut tanda tangan.',
              'Usulan yang punya angka dan dua nama lebih sulit diabaikan.'
            ],
            reaction: [
              'Dua nama. Itu tidak terlalu sulit dicari.',
              'Saya akan ajak satu rekan yang juga kesal soal AC itu.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba sekali lagi, Pak. Tidak ada salahnya.',
            trust: 10,
            care: 8,
            reply: [
              'Coba sekali lagi, Pak. Tidak ada salahnya.'
            ],
            reaction: [
              'Mengulang hal yang sama tanpa perubahan? Itu bukan keberanian, itu kebiasaan.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau memang tidak didengar, ya sudah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau memang tidak didengar, ya sudah.'
            ],
            reaction: [
              'Kamu baru saja membuang satu-satunya kesempatan saya untuk mencoba.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 2. GALIH ARSAKA */
    '2': [
      {
        statement: [
          'Kamu bilang cetak dua sisi. Tapi pelanggan saya banyak yang minta satu sisi.',
          'Katanya buat lampiran lamaran, harus rapi.',
          'Kalau saya paksa dua sisi, mereka pindah ke toko sebelah.'
        ],
        press: {
          text: 'Bagaimana menjaga pelanggan sambil tetap mengurangi kertas?',
          hint: 'Akui risiko kehilangan pelanggan. Tawarkan pilihan, bukan paksaan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan dipaksa, Bang. Beri pilihan: satu sisi tetap ada, tapi tawarkan dua sisi dengan harga sedikit lebih murah. Yang tidak butuh tetap beli, yang mau hemat ikut.',
            trust: 22,
            care: 24,
            reply: [
              'Jangan dipaksa, Bang. Beri pilihan.',
              'Satu sisi tetap ada. Tapi tawarkan dua sisi dengan harga sedikit lebih murah. Yang mau hemat ikut, yang tidak tetap beli.'
            ],
            reaction: [
              'Pilihan. Itu tidak membuat saya kehilangan pelanggan.',
              'Tapi hitung-hitungan harganya harus pas.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin tanyakan dulu ke pelanggan, mau satu sisi atau dua sisi.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin tanyakan dulu ke pelanggan, mau satu sisi atau dua sisi.'
            ],
            reaction: [
              'Bisa. Tapi kalau ditanya, semua orang bilang terserah, lalu minta satu sisi.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau pelanggannya keras kepala, ya sudah, tidak usah.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau pelanggannya keras kepala, ya sudah, tidak usah.'
            ],
            reaction: [
              'Mereka bukan keras kepala. Mereka cuma butuh kertasnya rapi untuk melamar kerja.'
            ]
          }
        ]
      },
      {
        statement: [
          'Oke, pilihan. Tapi kertas bekas yang sudah menumpuk di gudang itu bagaimana?',
          'Saya tidak punya tempat, dan kalau dibiarkan jadi sarang tikus.'
        ],
        press: {
          text: 'Apa langkah paling murah untuk kertas bekas yang sudah menumpuk?',
          hint: 'Cari solusi tanpa biaya besar, dengan melibatkan orang lain yang memang butuh.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Kertas bekas yang masih bersih bisa dijual ke pengepul, atau ditawarkan ke sekolah untuk latihan. Bapak tidak perlu gudang baru, cukup satu karung dan satu nomor pengepul.',
            trust: 24,
            care: 26,
            reply: [
              'Kertas yang masih bersih bisa dijual ke pengepul, atau ditawarkan ke sekolah untuk latihan.',
              'Bapak tidak perlu gudang baru. Cukup satu karung dan satu nomor pengepul.'
            ],
            reaction: [
              'Satu karung dan satu nomor. Itu bisa saya siapkan.',
              'Kalau pengepulnya mau ambil, lebih enak lagi.'
            ]
          },
          {
            quality: 'okay',
            text: 'Kumpulkan di kardus dulu, Bang, biar tidak berserakan.',
            trust: 12,
            care: 12,
            reply: [
              'Kumpulkan di kardus dulu, Bang, biar tidak berserakan.'
            ],
            reaction: [
              'Itu bisa. Setidaknya gudang tidak jadi sarang tikus.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya bakar saja kalau menumpuk.',
            trust: -8,
            care: 0,
            reply: [
              'Ya bakar saja kalau menumpuk.'
            ],
            reaction: [
              'Membakar kertas di belakang toko? Asapnya masuk ke rumah saya sendiri.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu ini banyak akal. Tapi saya sudah pernah janji mau hemat, dan lupa lagi.',
          'Bagaimana saya ingat terus?'
        ],
        press: {
          text: 'Apa yang bisa membuat kebiasaan ini bertahan?',
          hint: 'Tempel di tempat kerja, libatkan karyawan, dan ukur dengan hitungan sederhana.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Tempel catatan kecil di mesin fotokopi: dua sisi dulu, baru satu sisi. Setiap Jumat hitung berapa rim yang terpakai. Kalau turun, traktir karyawan kopi, Bang.',
            trust: 26,
            care: 28,
            reply: [
              'Tempel catatan kecil di mesin fotokopi: dua sisi dulu, baru satu sisi.',
              'Setiap Jumat hitung berapa rim yang terpakai. Kalau turun, traktir karyawan kopi, Bang.'
            ],
            reaction: [
              'Hitungan rim. Itu bisa saya lihat langsung.',
              'Dan kopi untuk karyawan, itu saya suka.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba ingat-ingat saja setiap kali cetak.',
            trust: 10,
            care: 8,
            reply: [
              'Coba ingat-ingat saja setiap kali cetak.'
            ],
            reaction: [
              'Ingat-ingat. Itu yang saya bilang tadi, dan selalu gagal.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau lupa, ya memang tidak niat.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau lupa, ya memang tidak niat.'
            ],
            reaction: [
              'Jangan menilai niat saya. Saya sudah bilang saya lupa, bukan menolak.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 3. RINO ELNINO */
    '3': [
      {
        statement: [
          'Oke, mural. Tapi galeri bilang sampah itu kotor, nggak layak dipajang.',
          'Kurator lebih suka kanvas bersih yang gampang dijual.',
          'Jadi buat apa gue susah payah?'
        ],
        press: {
          text: 'Apa yang membuat Rino tetap mau memakai sampah meski ditolak galeri?',
          hint: 'Hargai pilihan mediumnya. Bantu cari jalur lain selain galeri, jangan menyuruh ganti gaya.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Kalau galeri menolak, mural itu justru kuat di tempat yang tidak minta izin: dinding kampung, sekolah, pasar. Di situ orang yang kena panasnya bisa langsung lihat.',
            trust: 22,
            care: 26,
            reply: [
              'Kalau galeri menolak, mural itu justru kuat di tempat yang tidak minta izin.',
              'Dinding kampung, sekolah, pasar. Di situ orang yang kena panasnya bisa langsung lihat.'
            ],
            reaction: [
              'Dinding kampung. Itu bukan tempat yang butuh kurator.',
              'Tapi gue harus cari izin pemilik tembok.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin cari tempat lain yang mau menerima, Rin.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin cari tempat lain yang mau menerima, Rin.'
            ],
            reaction: [
              'Gampang dibilang. Tempat yang mau nerima sampah sebagai karya itu nggak banyak.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau galeri menolak, berarti idenya memang jelek.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau galeri menolak, berarti idenya memang jelek.'
            ],
            reaction: [
              'Galeri bukan dewa selera. Lo baru saja bilang karya gue jelek.'
            ]
          }
        ]
      },
      {
        statement: [
          'Tapi bikin mural dari sampah butuh bahan. Gue nggak punya duit buat beli.',
          'Dan gue nggak mau minta-minta ke orang.',
          'Itu bukan gaya gue.'
        ],
        press: {
          text: 'Bagaimana mengumpulkan bahan tanpa terlihat seperti mengemis?',
          hint: 'Tunjukkan bahwa bahan bisa datang dari orang yang justru ingin sampahnya dipakai.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Bahannya justru gratis: botol dan plastik dari tetangga, asal lo bilang mau dipakai untuk karya. Orang senang sampahnya dipakai, bukan cuma diminta.',
            trust: 24,
            care: 28,
            reply: [
              'Bahannya justru gratis: botol dan plastik dari tetangga.',
              'Asal lo bilang mau dipakai untuk karya. Orang senang sampahnya dipakai, bukan cuma diminta.'
            ],
            reaction: [
              'Jadi gue bukan minta. Gue nawarin karya.',
              'Itu beda. Itu gue bisa.'
            ]
          },
          {
            quality: 'okay',
            text: 'Bisa minta ke tetangga sedikit-sedikit.',
            trust: 12,
            care: 12,
            reply: [
              'Bisa minta ke tetangga sedikit-sedikit.'
            ],
            reaction: [
              'Minta tetap terasa minta. Tapi mungkin gue bisa coba.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya sudah, kalau tidak punya bahan, tidak usah bikin.',
            trust: -8,
            care: 0,
            reply: [
              'Ya sudah, kalau tidak punya bahan, tidak usah bikin.'
            ],
            reaction: [
              'Lo ngajak gue bikin, lalu nyuruh gue berhenti. Pilih satu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Oke, gue mau coba. Tapi gue takut cuma jadi proyek setengah jalan.',
          'Kayak biasanya. Semangat di awal, hilang di tengah.',
          'Gimana biar gue nggak berhenti?'
        ],
        press: {
          text: 'Apa yang bisa menjaga karya ini selesai?',
          hint: 'Beri tenggat kecil, teman yang mengingatkan, dan hasil yang bisa dilihat cepat.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Bikin satu panel kecil dulu, selesai dalam dua minggu, lalu foto sebelum-sesudah. Karya yang sudah kelihatan lebih sulit ditinggalkan.',
            trust: 26,
            care: 28,
            reply: [
              'Bikin satu panel kecil dulu, selesai dalam dua minggu, lalu foto sebelum-sesudah.',
              'Karya yang sudah kelihatan lebih sulit ditinggalkan.'
            ],
            reaction: [
              'Satu panel. Dua minggu. Itu bisa gue pegang.',
              'Dan foto sebelum-sesudah, itu bahan promosi juga.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba targetkan saja, Rin.',
            trust: 10,
            care: 8,
            reply: [
              'Coba targetkan saja, Rin.'
            ],
            reaction: [
              'Target tanpa tanggal itu cuma harapan.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau takut gagal, ya jangan mulai.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau takut gagal, ya jangan mulai.'
            ],
            reaction: [
              'Gue bukan takut gagal. Gue takut jadi orang yang cuma ngomong. Lo malah nyuruh gue diam.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 4. ARUM FATI */
    '4': [
      {
        statement: [
          'Kamu bilang kompos. Tapi tetangga Ibu sudah protes soal bau.',
          'Kalau Ibu bikin komposter, mereka bisa marah lagi.',
          'Ibu tidak mau ribut dengan tetangga.'
        ],
        press: {
          text: 'Bagaimana mengolah sisa makanan tanpa mengganggu tetangga?',
          hint: 'Akui keluhan tetangga. Cari cara yang tidak berbau dan tidak butuh lahan luas.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Komposter tertutup, ditaruh di belakang, tidak berbau kalau plastiknya tidak tercampur. Kalau tetangga tetap khawatir, ajak mereka lihat langsung, Bu. Yang tidak dilihat selalu terdengar lebih buruk.',
            trust: 22,
            care: 26,
            reply: [
              'Komposter tertutup, ditaruh di belakang, tidak berbau kalau plastiknya tidak tercampur.',
              'Kalau tetangga tetap khawatir, ajak mereka lihat langsung, Bu. Yang tidak dilihat selalu terdengar lebih buruk.'
            ],
            reaction: [
              'Diajak lihat langsung. Itu bisa meredakan.',
              'Tapi Ibu tetap harus beli wadah tertutup.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin coba sedikit dulu, Bu, biar tidak bau.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin coba sedikit dulu, Bu, biar tidak bau.'
            ],
            reaction: [
              'Sedikit pun kalau bau, tetangga tetap komplain.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tetangga protes, ya sudah, buang saja.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau tetangga protes, ya sudah, buang saja.'
            ],
            reaction: [
              'Membuangnya ke mana? Di belakang warung Ibu sendiri yang bau.'
            ]
          }
        ]
      },
      {
        statement: [
          'Oke, dua tempat. Tapi siapa yang mau ambil sisa makanannya tiap hari?',
          'Ibu tidak bisa antar sendiri, warung harus dijaga.',
          'Kalau menumpuk dua hari, sudah belatung.'
        ],
        press: {
          text: 'Siapa yang bisa membantu mengambil sisa makanan itu?',
          hint: 'Cari pihak yang memang butuh sisa makanannya: peternak, tukang kompos, atau pemuda kampung.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Ada peternak yang justru butuh sisa sayur, Bu. Kalau Ibu pisahkan dari plastik, dia mau ambil tiap sore. Ibu tidak perlu antar.',
            trust: 24,
            care: 28,
            reply: [
              'Ada peternak yang justru butuh sisa sayur, Bu.',
              'Kalau Ibu pisahkan dari plastik, dia mau ambil tiap sore. Ibu tidak perlu antar.'
            ],
            reaction: [
              'Tiap sore diambil. Itu justru menghemat kerja Ibu.',
              'Ibu kenal satu orang yang punya ternak di belakang pasar.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin tanya-tanya dulu, siapa yang mau ambil.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin tanya-tanya dulu, siapa yang mau ambil.'
            ],
            reaction: [
              'Bisa. Tapi sementara belum ada, sisa makanannya tetap menumpuk.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya sudah, kalau tidak ada yang ambil, biarkan.',
            trust: -8,
            care: 0,
            reply: [
              'Ya sudah, kalau tidak ada yang ambil, biarkan.'
            ],
            reaction: [
              'Membiarkan itu yang bikin belatung datang tadi.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu ini pintar cari akal. Tapi warung Ibu kecil, tidak bisa banyak ubah.',
          'Apa yang bisa Ibu ukur supaya tidak cuma janji?'
        ],
        press: {
          text: 'Bukti kecil apa yang bisa Ibu lihat sendiri minggu ini?',
          hint: 'Beri hitungan sederhana yang bisa dilakukan sambil berjualan, tanpa alat baru.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Cukup hitung, Bu: berapa ember sisa makanan per hari sebelum dan sesudah. Kalau turun, porsinya perlu disesuaikan lagi. Angkanya kecil, tapi Ibu yang pegang.',
            trust: 26,
            care: 28,
            reply: [
              'Cukup hitung, Bu: berapa ember sisa makanan per hari sebelum dan sesudah.',
              'Kalau turun, porsinya perlu disesuaikan lagi. Angkanya kecil, tapi Ibu yang pegang.'
            ],
            reaction: [
              'Ember. Itu Ibu bisa hitung sambil cuci piring.',
              'Besok Ibu mulai catat di papan kecil dekat kasir.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba perhatikan saja setiap hari, Bu.',
            trust: 10,
            care: 8,
            reply: [
              'Coba perhatikan saja setiap hari, Bu.'
            ],
            reaction: [
              'Memperhatikan tanpa mencatat, nanti lupa lagi.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau warung kecil, ya percuma.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau warung kecil, ya percuma.'
            ],
            reaction: [
              'Warung kecil ini yang menghidupi keluarga Ibu. Jangan diremehkan.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 5. SIFA IRAWATI */
    '5': [
      {
        statement: [
          'Kamu tahu tidak, poster di ruang tunggu itu sering disobek atau dicoret.',
          'Dan pasien datang untuk obat, bukan ceramah.',
          'Saya tidak mau mereka merasa dimarahi.'
        ],
        press: {
          text: 'Bagaimana menyampaikan pesan tanpa membuat pasien merasa diceramahi?',
          hint: 'Jangan menambah beban dokter. Tempelkan pesan pada hal yang pasien memang butuh baca.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Tempel di tempat yang pasien memang baca: dekat loket, dekat timbangan, dekat tempat obat. Satu kalimat saja, bukan ceramah: genangan di rumah bikin diare kambuh.',
            trust: 22,
            care: 24,
            reply: [
              'Tempel di tempat yang pasien memang baca: dekat loket, dekat timbangan, dekat tempat obat.',
              'Satu kalimat saja, bukan ceramah: genangan di rumah bikin diare kambuh.'
            ],
            reaction: [
              'Satu kalimat di dekat timbangan. Itu tidak terasa seperti ceramah.',
              'Dan mereka memang menunggu di situ.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin cukup satu poster kecil, Bu, jangan banyak.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin cukup satu poster kecil, Bu, jangan banyak.'
            ],
            reaction: [
              'Satu poster. Tapi isinya harus saya tulis sendiri.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau disobek, ya memang pasiennya tidak peduli.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau disobek, ya memang pasiennya tidak peduli.'
            ],
            reaction: [
              'Mereka peduli pada anaknya yang demam. Bukan pada poster.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik. Tapi saya tidak bisa memantau genangan di rumah pasien.',
          'Saya hanya melihat mereka waktu sudah sakit.',
          'Sisanya bukan jangkauan saya.'
        ],
        press: {
          text: 'Apa yang bisa dilakukan tanpa harus ke rumah pasien?',
          hint: 'Tawarkan satu pertanyaan saat periksa, lalu data itu diteruskan ke pihak yang berwenang.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Justru dari kursi periksa, Bu. Satu pertanyaan: di sekitar rumah ada genangan atau sampah menumpuk? Kalau banyak yang jawab iya, itu data untuk puskesmas, bukan tugas Ibu sendirian.',
            trust: 24,
            care: 28,
            reply: [
              'Justru dari kursi periksa, Bu. Satu pertanyaan: di sekitar rumah ada genangan atau sampah menumpuk?',
              'Kalau banyak yang jawab iya, itu data untuk puskesmas, bukan tugas Ibu sendirian.'
            ],
            reaction: [
              'Satu pertanyaan. Itu tidak menambah waktu periksa.',
              'Dan datanya bisa saya serahkan ke puskesmas.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin tanyakan sekali saja ke pasien.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin tanyakan sekali saja ke pasien.'
            ],
            reaction: [
              'Sekali. Tapi kalau tidak dicatat, pertanyaan itu hilang.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya sudah, itu bukan urusan Ibu.',
            trust: -8,
            care: 0,
            reply: [
              'Ya sudah, itu bukan urusan Ibu.'
            ],
            reaction: [
              'Lalu siapa yang mengurus? Saya yang melihat mereka demam tiap minggu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu membuat ini terdengar sederhana. Tapi shift saya panjang, dan saya mudah lupa.',
          'Bagaimana saya tahu ini benar-benar jalan, bukan cuma niat baik?'
        ],
        press: {
          text: 'Bukti apa yang bisa Ibu lihat dalam sebulan?',
          hint: 'Minta hitungan kecil yang bisa dicek, dan jelaskan apa yang dilakukan dengan hasilnya.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Sebulan, Bu: hitung berapa pasien yang jawab soal genangan. Kalau angkanya cukup, kita bawa ke puskesmas. Kalau nol, saya yang salah.',
            trust: 26,
            care: 28,
            reply: [
              'Sebulan, Bu: hitung berapa pasien yang jawab soal genangan.',
              'Kalau angkanya cukup, kita bawa ke puskesmas. Kalau nol, saya yang salah.'
            ],
            reaction: [
              'Angka yang bisa saya bawa ke rapat puskesmas.',
              'Baik. Saya akan coba satu bulan.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba dulu sebulan, Bu.',
            trust: 10,
            care: 8,
            reply: [
              'Coba dulu sebulan, Bu.'
            ],
            reaction: [
              'Sebulan tanpa ukuran apa pun? Itu cuma menambah ingatan saya.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau sibuk, ya tidak usah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau sibuk, ya tidak usah.'
            ],
            reaction: [
              'Saya selalu sibuk. Kalau itu alasan untuk berhenti, tidak akan pernah ada yang mulai.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 6. HUSSAIN ALKAR */
    '6': [
      {
        statement: [
          'Saya sudah bantu carikan data. Tapi data sampah lokal itu tidak lengkap.',
          'Banyak yang hanya taksiran, bukan angka pasti.',
          'Dengan data seperti itu, kamu mau bicara ke publik?'
        ],
        press: {
          text: 'Bagaimana bersikap jujur soal data yang belum lengkap?',
          hint: 'Akui keterbatasan data. Tunjukkan cara menyebut ketidakpastian tanpa kehilangan kredibilitas.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Justru sebut ketidakpastiannya, Pak: ini taksiran, ini angka pasti. Publik lebih percaya pada angka yang jujur soal batasnya daripada angka bulat yang terlalu rapi.',
            trust: 22,
            care: 24,
            reply: [
              'Justru sebut ketidakpastiannya, Pak: ini taksiran, ini angka pasti.',
              'Publik lebih percaya pada angka yang jujur soal batasnya daripada angka bulat yang terlalu rapi.'
            ],
            reaction: [
              'Hm. Kejujuran metodologis. Itu argumen yang saya hormati.',
              'Tapi tetap, angka taksiran mudah dibantah.'
            ]
          },
          {
            quality: 'okay',
            text: 'Saya akan bilang saja datanya belum lengkap.',
            trust: 12,
            care: 10,
            reply: [
              'Saya akan bilang saja datanya belum lengkap.'
            ],
            reaction: [
              'Mengaku tidak lengkap tanpa menjelaskan batasnya hanya membuat orang ragu pada semuanya.'
            ]
          },
          {
            quality: 'weak',
            text: 'Tidak apa-apa, yang penting angkanya besar.',
            trust: -8,
            care: 0,
            reply: [
              'Tidak apa-apa, yang penting angkanya besar.'
            ],
            reaction: [
              'Dan di situ kamu kehilangan saya. Angka besar tanpa dasar itu persis yang saya benci.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik. Tapi kalau kamu bicara ke publik, kamu harus siap ditanya balik.',
          'Banyak yang akan menyerang, bukan bertanya.',
          'Mereka tidak peduli data, mereka peduli menang.'
        ],
        press: {
          text: 'Bagaimana bersiap menghadapi serangan, bukan pertanyaan?',
          hint: 'Batasi fokus. Jangan mencoba menang di semua titik debat.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Saya siapkan tiga jawaban inti dan satu angka. Yang di luar itu saya akui belum tahu. Menjawab semua serangan justru membuat kita kehilangan inti.',
            trust: 24,
            care: 26,
            reply: [
              'Saya siapkan tiga jawaban inti dan satu angka.',
              'Yang di luar itu saya akui belum tahu. Menjawab semua serangan justru membuat kita kehilangan inti.'
            ],
            reaction: [
              'Tiga jawaban dan satu angka. Itu disiplin.',
              'Kamu tidak mencoba terdengar pintar di semua hal. Bagus.'
            ]
          },
          {
            quality: 'okay',
            text: 'Saya akan belajar menjawab, Pak.',
            trust: 12,
            care: 10,
            reply: [
              'Saya akan belajar menjawab, Pak.'
            ],
            reaction: [
              'Belajar itu lama. Publik tidak menunggu kamu siap.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau diserang, saya serang balik.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau diserang, saya serang balik.'
            ],
            reaction: [
              'Lalu kamu jadi sama seperti mereka. Itu bukan debat, itu keributan.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu sudah lebih siap dari yang saya duga.',
          'Tapi saya ingin lihat ini dipakai, bukan cuma disiapkan.',
          'Banyak orang sibuk menyiapkan, lalu tidak pernah tampil.'
        ],
        press: {
          text: 'Apa yang bisa Pak Hussain lihat sebagai bukti?',
          hint: 'Minta tanggal nyata. Komitmen yang bisa ditagih lebih kuat daripada rencana.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Beri saya satu tanggal, Pak. Saya presentasi di kelas Bapak bulan ini, pakai data yang Bapak bantu. Kalau tidak jadi, Bapak boleh menagih.',
            trust: 26,
            care: 28,
            reply: [
              'Beri saya satu tanggal, Pak. Saya presentasi di kelas Bapak bulan ini, pakai data yang Bapak bantu.',
              'Kalau tidak jadi, Bapak boleh menagih.'
            ],
            reaction: [
              'Tanggal. Itu yang bisa saya pegang.',
              'Baik. Saya beri kamu sepuluh menit di kelas, dua minggu dari sekarang.'
            ]
          },
          {
            quality: 'okay',
            text: 'Nanti kalau sudah siap, saya kabari, Pak.',
            trust: 10,
            care: 8,
            reply: [
              'Nanti kalau sudah siap, saya kabari, Pak.'
            ],
            reaction: [
              'Nanti. Kata itu yang membuat banyak hal tidak pernah terjadi.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tidak sempat, ya tidak apa-apa.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau tidak sempat, ya tidak apa-apa.'
            ],
            reaction: [
              'Kamu baru saja memberi izin pada diri sendiri untuk tidak tampil.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 7. AVAN CHANIAGO */
    '7': [
      {
        statement: [
          'Kamu bilang gabung perjalanan. Tapi penumpang saya sudah pesan jam.',
          'Tidak bisa saya tunda, nanti mereka marah.',
          'Kalau saya gabung, saya yang kena omel.'
        ],
        press: {
          text: 'Bagaimana menghemat tanpa mengorbankan jadwal penumpang?',
          hint: 'Akui jadwal adalah napas usaha. Cari penghematan yang tidak mengubah janji ke penumpang.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan ubah janji, ubah kebiasaan mesinnya, Bang: matikan mesin saat menunggu, servis rutin, tekanan ban dicek. Itu hemat tanpa menunda siapa pun.',
            trust: 22,
            care: 24,
            reply: [
              'Jangan ubah janji, ubah kebiasaan mesinnya, Bang.',
              'Matikan mesin saat menunggu, servis rutin, tekanan ban dicek. Itu hemat tanpa menunda siapa pun.'
            ],
            reaction: [
              'Mesin mati waktu nunggu. Itu memang bisa.',
              'Tapi tekanan ban, Abang jarang cek.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin matikan mesin kalau menunggu lama, Bang.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin matikan mesin kalau menunggu lama, Bang.'
            ],
            reaction: [
              'Kalau lama. Tapi kalau AC mati, penumpang protes.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tidak bisa gabung, ya boros terus.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau tidak bisa gabung, ya boros terus.'
            ],
            reaction: [
              'Gampang bilang boros. Bensin itu dari kantong Abang, bukan kantong kamu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Oke, itu masuk akal. Tapi soal sampah penumpang, Abang bukan tukang bersih-bersih.',
          'Kalau Abang tegur, mereka bisa tersinggung dan tidak naik lagi.',
          'Itu langsung kena nafkah Abang.'
        ],
        press: {
          text: 'Bagaimana menegur tanpa kehilangan penumpang?',
          hint: 'Jangan menuduh orangnya. Sediakan tempat dan jadikan itu kebiasaan mobil.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan menegur, sediakan. Satu kantong sampah digantung di pintu, dan kalimatnya: taruh di sini saja, Bang, nanti saya buang di tempatnya. Orang jarang menolak kalau sudah disediakan.',
            trust: 24,
            care: 28,
            reply: [
              'Jangan menegur, sediakan. Satu kantong sampah digantung di pintu.',
              'Kalimatnya: taruh di sini saja, Bang, nanti saya buang di tempatnya. Orang jarang menolak kalau sudah disediakan.'
            ],
            reaction: [
              'Sediakan, bukan tegur. Itu tidak bikin penumpang tersinggung.',
              'Abang bisa gantung kantong di belakang kursi.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin sediakan kantong sampah saja di mobil.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin sediakan kantong sampah saja di mobil.'
            ],
            reaction: [
              'Itu bisa. Tapi kalau tidak pernah diingatkan, kantongnya kosong terus.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau penumpang buang sampah, ya biarkan.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau penumpang buang sampah, ya biarkan.'
            ],
            reaction: [
              'Abang yang nyetir, tapi sampahnya dibuang dari jendela mobil Abang.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu ini ngajak Abang berubah, ya.',
          'Tapi Abang sering lupa bawa botol sendiri.',
          'Keluar subuh, buru-buru, ya sudah, beli air di jalan.'
        ],
        press: {
          text: 'Apa yang membuat Abang ingat terus?',
          hint: 'Taruh di tempat yang selalu terlihat saat berangkat. Libatkan penumpang tetap.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Taruh botol di dekat rem tangan, Bang. Setiap kali berangkat, kelihatan. Dan kalau ada penumpang tetap, bilang sekali: saya bawa botol, Bang. Habis itu tidak perlu diingat lagi.',
            trust: 26,
            care: 28,
            reply: [
              'Taruh botol di dekat rem tangan, Bang. Setiap kali berangkat, kelihatan.',
              'Kalau ada penumpang tetap, bilang sekali: saya bawa botol, Bang. Habis itu tidak perlu diingat lagi.'
            ],
            reaction: [
              'Di dekat rem tangan. Itu selalu kelihatan.',
              'Dan penumpang tetap, mereka malah bisa ikut bawa.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba ingat-ingat saja, Bang.',
            trust: 10,
            care: 8,
            reply: [
              'Coba ingat-ingat saja, Bang.'
            ],
            reaction: [
              'Ingat-ingat itu yang selalu gagal waktu subuh.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau lupa, ya sudah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau lupa, ya sudah.'
            ],
            reaction: [
              'Berarti tidak ada yang berubah. Abang tetap beli air kemasan tiap hari.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 8. ADELIA */
    '8': [
      {
        statement: [
          'Kotak pengumpulan itu ide bagus. Tapi siapa yang mau menerima isinya?',
          'Kalau tidak ada yang mengolah, kotak itu cuma jadi gudang baru.',
          'Dan gudang berisi logam berat itu bukan tempat yang aman.'
        ],
        press: {
          text: 'Bagaimana memastikan kotak itu tidak berhenti di gudang?',
          hint: 'Cari penerima dulu sebelum mulai mengumpulkan. Jangan mengumpulkan tanpa tujuan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan mulai dari kotak, mulai dari penerima. Cari dulu satu tempat atau bank sampah yang mau menerima e-waste, baru kita kumpulkan. Kalau tidak ada penerima, kotak memang cuma gudang.',
            trust: 22,
            care: 26,
            reply: [
              'Jangan mulai dari kotak, mulai dari penerima.',
              'Cari dulu satu tempat atau bank sampah yang mau menerima e-waste, baru kita kumpulkan. Kalau tidak ada penerima, kotak memang cuma gudang.'
            ],
            reaction: [
              'Penerima dulu. Itu urutan yang benar.',
              'Saya bisa cek laboratorium kampus, mungkin mereka tahu.'
            ]
          },
          {
            quality: 'okay',
            text: 'Kita cari penerimanya dulu, baru kumpulkan.',
            trust: 12,
            care: 10,
            reply: [
              'Kita cari penerimanya dulu, baru kumpulkan.'
            ],
            reaction: [
              'Iya. Tapi mencari penerima butuh waktu, dan sampahnya sudah menumpuk di meja saya.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya kumpulkan dulu, nanti dipikirkan.',
            trust: -8,
            care: 0,
            reply: [
              'Ya kumpulkan dulu, nanti dipikirkan.'
            ],
            reaction: [
              'Itu persis pola yang bikin sampah elektronik menumpuk di rumah orang.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik. Tapi eksperimen saya butuh komponen.',
          'Kalau semua harus diserahkan, saya tidak bisa kerja.',
          'Saya tidak mau berhenti jadi peneliti hanya karena takut limbah.'
        ],
        press: {
          text: 'Bagaimana memisahkan komponen untuk eksperimen dari limbah berbahaya?',
          hint: 'Bedakan yang aman dan yang berbahaya. Buat aturan sendiri yang jelas dan bisa dibaca siapa pun.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Buat aturan sendiri: yang aman untuk dibongkar, yang mengandung baterai atau tabung diserahkan. Tempel daftarnya di meja. Eksperimen jalan, limbah tidak nyasar.',
            trust: 24,
            care: 28,
            reply: [
              'Buat aturan sendiri: yang aman untuk dibongkar, yang mengandung baterai atau tabung diserahkan.',
              'Tempel daftarnya di meja. Eksperimen jalan, limbah tidak nyasar.'
            ],
            reaction: [
              'Daftar di meja. Itu bisa saya buat hari ini.',
              'Baterai dan tabung. Dua itu yang paling berbahaya.'
            ]
          },
          {
            quality: 'okay',
            text: 'Pisahkan saja mana yang berbahaya, mana yang tidak.',
            trust: 12,
            care: 12,
            reply: [
              'Pisahkan saja mana yang berbahaya, mana yang tidak.'
            ],
            reaction: [
              'Dipisahkan di kepala saya? Itu tidak cukup. Saya butuh catatan.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya sudah, bongkar semua, nanti dilihat.',
            trust: -8,
            care: 0,
            reply: [
              'Ya sudah, bongkar semua, nanti dilihat.'
            ],
            reaction: [
              'Nanti dilihat itu artinya tidak dilihat. Saya tahu betul pola itu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu tahu, saya lebih percaya data daripada janji.',
          'Bagaimana saya tahu ini bukan cuma rencana di kepala kita?'
        ],
        press: {
          text: 'Bukti terukur apa yang bisa Adelia pegang?',
          hint: 'Minta catatan sederhana: tanggal, jenis, berat, dan ke mana diserahkan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Catat beratnya, Bu. Satu buku: tanggal, jenis, berat, diserahkan ke mana. Dalam sebulan kita punya angka, bukan janji. Itu data, dan kamu yang paling suka data.',
            trust: 26,
            care: 28,
            reply: [
              'Catat beratnya, Bu. Satu buku: tanggal, jenis, berat, diserahkan ke mana.',
              'Dalam sebulan kita punya angka, bukan janji. Itu data, dan kamu yang paling suka data.'
            ],
            reaction: [
              'Empat kolom. Itu bisa saya buat di buku lama.',
              'Dan dalam sebulan, kita punya grafik. Saya suka grafik.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba catat saja setiap kali menyerahkan.',
            trust: 10,
            care: 8,
            reply: [
              'Coba catat saja setiap kali menyerahkan.'
            ],
            reaction: [
              'Mencatat tanpa kolom yang jelas, nanti angkanya tidak bisa dibandingkan.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tidak sempat mencatat, ya tidak apa-apa.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau tidak sempat mencatat, ya tidak apa-apa.'
            ],
            reaction: [
              'Kalau tidak dicatat, itu bukan bukti. Itu cuma cerita.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 9. ZIA SINAGA */
    '9': [
      {
        statement: [
          'Kak, aku sudah usul programnya. Tapi pembina bilang itu bukan prioritas.',
          'Katanya kegiatan lain sudah penuh.',
          'Aku jadi malu sudah semangat-semangat.'
        ],
        press: {
          text: 'Bagaimana melanjutkan saat usulan ditolak pembina?',
          hint: 'Jangan melawan pembina. Kecilkan programnya sampai bisa masuk ke kegiatan yang sudah ada.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan bikin program baru, Kak. Sisipkan ke kegiatan yang sudah ada: pemilahan saat kemah, satu pos edukasi di perkemahan. Pembina lebih mudah setuju kalau tidak menambah jadwal.',
            trust: 22,
            care: 26,
            reply: [
              'Jangan bikin program baru, Kak. Sisipkan ke kegiatan yang sudah ada.',
              'Pemilahan saat kemah, satu pos edukasi di perkemahan. Pembina lebih mudah setuju kalau tidak menambah jadwal.'
            ],
            reaction: [
              'Sisipkan. Bukan nambah kegiatan.',
              'Itu kedengarannya mungkin, Kak.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin coba bicara lagi ke pembina, Kak.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin coba bicara lagi ke pembina, Kak.'
            ],
            reaction: [
              'Kalau bicaranya sama, jawabannya juga akan sama.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau pembina menolak, ya sudah, berhenti.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau pembina menolak, ya sudah, berhenti.'
            ],
            reaction: [
              'Kak, aku baru sekali ditolak. Jangan suruh aku menyerah secepat itu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kalau cuma satu pos, apa cukup?',
          'Aku takut dianggap cuma formalitas.',
          'Nanti orang cuma foto, lalu selesai.'
        ],
        press: {
          text: 'Apa yang membuat satu kegiatan kecil tidak jadi formalitas?',
          hint: 'Kuncinya pengulangan dan catatan. Yang diulang jadi kebiasaan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Cukup kalau diulang dan dihitung, Kak. Satu pos, tapi setiap kemah, dan catat berapa sampah yang terpilah. Yang diulang jadi kebiasaan, yang sekali jadi formalitas.',
            trust: 24,
            care: 28,
            reply: [
              'Cukup kalau diulang dan dihitung, Kak.',
              'Satu pos, tapi setiap kemah, dan catat berapa sampah yang terpilah. Yang diulang jadi kebiasaan, yang sekali jadi formalitas.'
            ],
            reaction: [
              'Diulang dan dihitung. Berarti bukan cuma foto.',
              'Aku bisa bikin buku catatan kecil untuk tiap kemah.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba dulu satu kali, Kak, lihat hasilnya.',
            trust: 12,
            care: 12,
            reply: [
              'Coba dulu satu kali, Kak, lihat hasilnya.'
            ],
            reaction: [
              'Satu kali itu justru yang aku takutkan jadi formalitas.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau cuma formalitas, ya tidak usah.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau cuma formalitas, ya tidak usah.'
            ],
            reaction: [
              'Jadi lebih baik tidak ada sama sekali? Aku tidak setuju.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kak, aku takut semangatku hilang lagi seperti dulu.',
          'Biasanya aku mulai sendiri, lalu capek, lalu diam.',
          'Bagaimana aku menjaga ini tetap jalan?'
        ],
        press: {
          text: 'Apa yang membuat Zia tidak sendirian?',
          hint: 'Bagi peran ke beberapa orang. Semangat yang bergantung pada satu orang mudah habis.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Cari dua teman, Kak: satu pegang jadwal, satu pegang catatan. Kalau ada tiga orang, capeknya dibagi, dan semangat tidak bergantung pada satu orang saja.',
            trust: 26,
            care: 28,
            reply: [
              'Cari dua teman, Kak: satu pegang jadwal, satu pegang catatan.',
              'Kalau ada tiga orang, capeknya dibagi, dan semangat tidak bergantung pada satu orang saja.'
            ],
            reaction: [
              'Tiga orang. Aku sudah tahu siapa dua orangnya.',
              'Kalau aku capek, masih ada yang lain.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba ajak satu teman saja dulu.',
            trust: 10,
            care: 8,
            reply: [
              'Coba ajak satu teman saja dulu.'
            ],
            reaction: [
              'Satu teman. Kalau dia sibuk, aku sendirian lagi.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau semangatnya hilang, ya memang tidak kuat.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau semangatnya hilang, ya memang tidak kuat.'
            ],
            reaction: [
              'Kak, aku bukan tidak kuat. Aku cuma capek sendirian.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 10. IGNATIUS BARA */
    '10': [
      {
        statement: [
          'Kerja bakti bagus. Tapi setelah bersih, dua minggu kemudian sampah lagi.',
          'Warga bersih-bersih kalau ada acara. Habis itu lupa.',
          'Saya sudah bosan mengulang hal yang sama.'
        ],
        press: {
          text: 'Bagaimana membuat kebersihan bertahan, bukan cuma sehari?',
          hint: 'Akui pola musiman. Tawarkan yang rutin dan kecil, bukan acara besar sekali setahun.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan bergantung pada kerja bakti besar, Pak. Sepuluh menit tiap Sabtu di gang masing-masing lebih tahan daripada sehari bersih lalu dua minggu kotor.',
            trust: 22,
            care: 24,
            reply: [
              'Jangan bergantung pada kerja bakti besar, Pak.',
              'Sepuluh menit tiap Sabtu di gang masing-masing lebih tahan daripada sehari bersih lalu dua minggu kotor.'
            ],
            reaction: [
              'Sepuluh menit tiap Sabtu. Itu tidak terasa seperti beban.',
              'Tapi tetap butuh yang mengingatkan tiap minggu.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin dijadwalkan rutin, Pak, bukan cuma sekali.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin dijadwalkan rutin, Pak, bukan cuma sekali.'
            ],
            reaction: [
              'Jadwal rutin tanpa pengawas biasanya jadi tulisan di dinding saja.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau warga memang lupa, ya tidak ada harapan.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau warga memang lupa, ya tidak ada harapan.'
            ],
            reaction: [
              'Saya tidak pernah bilang tidak ada harapan. Kamu yang bilang.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu tahu tidak, puntung rokok itu kecil. Orang tidak merasa bersalah.',
          'Bagaimana menegur perokok tanpa berkelahi?',
          'Saya sudah capek ribut di jalan.'
        ],
        press: {
          text: 'Apa cara yang tidak memicu perkelahian?',
          hint: 'Jangan menegur orangnya. Sediakan tempatnya, dan libatkan pemilik warung.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan menegur orangnya, sediakan tempatnya. Kaleng bekas di depan warung, satu tulisan: puntung di sini. Orang malas berdebat, tapi mau menaruh kalau ada tempatnya.',
            trust: 24,
            care: 28,
            reply: [
              'Jangan menegur orangnya, sediakan tempatnya.',
              'Kaleng bekas di depan warung, satu tulisan: puntung di sini. Orang malas berdebat, tapi mau menaruh kalau ada tempatnya.'
            ],
            reaction: [
              'Kaleng bekas. Itu murah, dan tidak mengundang ribut.',
              'Saya bisa minta pemilik warung ikut menjaga.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin pasang tulisan larangan membuang puntung.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin pasang tulisan larangan membuang puntung.'
            ],
            reaction: [
              'Tulisan larangan tanpa tempat, orang tetap buang di got.'
            ]
          },
          {
            quality: 'weak',
            text: 'Tegur saja keras-keras biar kapok.',
            trust: -8,
            care: 0,
            reply: [
              'Tegur saja keras-keras biar kapok.'
            ],
            reaction: [
              'Itu cara tercepat untuk memicu perkelahian. Saya sudah coba.'
            ]
          }
        ]
      },
      {
        statement: [
          'Baik. Tapi saya ingin lihat ini jalan, bukan cuma ide bagus di kepala kita.',
          'Apa yang bisa saya pegang?',
          'Saya sudah terlalu sering lihat rencana bagus berhenti di rapat.'
        ],
        press: {
          text: 'Bukti apa yang bisa Bapak lihat dalam sebulan?',
          hint: 'Pilih sedikit titik rawan, pasang alat sederhana, lalu bandingkan angka kejadian.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Sebulan, Pak: tandai lima titik paling rawan, pasang tempat puntung, catat kejadian kebakaran kecil. Kalau turun, itu bukan cerita, itu angka.',
            trust: 26,
            care: 28,
            reply: [
              'Sebulan, Pak: tandai lima titik paling rawan, pasang tempat puntung, catat kejadian kebakaran kecil.',
              'Kalau turun, itu bukan cerita, itu angka.'
            ],
            reaction: [
              'Lima titik. Itu bisa saya tandai minggu ini.',
              'Dan angka kejadian, itu memang data kami.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba dulu sebulan, Pak, lihat hasilnya.',
            trust: 10,
            care: 8,
            reply: [
              'Coba dulu sebulan, Pak, lihat hasilnya.'
            ],
            reaction: [
              'Lihat hasilnya bagaimana kalau tidak ada yang dicatat?'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tidak berhasil, ya sudah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau tidak berhasil, ya sudah.'
            ],
            reaction: [
              'Kami tidak pernah bekerja dengan kalimat itu. Api tidak padam kalau kita menyerah.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 11. ASMAWI KOSMAN */
    '11': [
      {
        statement: [
          'Jadwal piket sudah saya tempel. Tiga hari pertama jalan.',
          'Minggu kedua sudah tidak ada yang peduli.',
          'Saya capek menegur terus.'
        ],
        press: {
          text: 'Kenapa jadwal piket cepat luntur?',
          hint: 'Jangan salahkan penghuni. Cari kenapa aturan tidak bertahan, lalu bagi rasa memiliki.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jadwal luntur kalau tidak ada yang merasa memiliki, Pak. Ganti dari menegur jadi melibatkan: satu penghuni jadi koordinator tiap bulan, bergilir. Yang merasa pegang, biasanya menjaga.',
            trust: 22,
            care: 26,
            reply: [
              'Jadwal luntur kalau tidak ada yang merasa memiliki, Pak.',
              'Ganti dari menegur jadi melibatkan: satu penghuni jadi koordinator tiap bulan, bergilir. Yang merasa pegang, biasanya menjaga.'
            ],
            reaction: [
              'Koordinator bergilir. Itu mengurangi kerja saya.',
              'Tapi kalau koordinatornya malas, bagaimana?'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin perlu diingatkan lagi tiap minggu, Pak.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin perlu diingatkan lagi tiap minggu, Pak.'
            ],
            reaction: [
              'Diingatkan terus berarti saya yang kerja, bukan mereka.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau penghuni malas, ya tidak bisa diapa-apakan.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau penghuni malas, ya tidak bisa diapa-apakan.'
            ],
            reaction: [
              'Mereka membayar sewa. Kalau saya bilang tidak bisa diapa-apakan, saya yang gagal mengelola.'
            ]
          }
        ]
      },
      {
        statement: [
          'Koordinator bergilir. Tapi saya tetap yang disalahkan kalau air mati.',
          'Penghuni telepon saya tengah malam.',
          'Itu yang paling membuat saya capek.'
        ],
        press: {
          text: 'Bagaimana mengurangi beban Bapak saat masalah air datang?',
          hint: 'Buat jalur komunikasi dan pembagian tugas. Jangan biarkan Bapak sendirian menanggung semua.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Buat satu grup, satu nomor tukang, satu jadwal cek toren. Kalau air mati, yang telepon koordinator dulu, bukan Bapak. Bapak hanya pegang keputusan besar.',
            trust: 24,
            care: 28,
            reply: [
              'Buat satu grup, satu nomor tukang, satu jadwal cek toren.',
              'Kalau air mati, yang telepon koordinator dulu, bukan Bapak. Bapak hanya pegang keputusan besar.'
            ],
            reaction: [
              'Koordinator yang telepon dulu. Itu artinya saya bisa tidur.',
              'Nomor tukang dan jadwal cek toren, itu bisa saya siapkan.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin buat grup kosan biar komunikasinya jelas.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin buat grup kosan biar komunikasinya jelas.'
            ],
            reaction: [
              'Grup tanpa pembagian tugas cuma jadi tempat mengeluh.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya memang sudah tugas Bapak mengurus semuanya.',
            trust: -8,
            care: 0,
            reply: [
              'Ya memang sudah tugas Bapak mengurus semuanya.'
            ],
            reaction: [
              'Itu kalimat yang membuat pemilik kos cepat tua.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kedengarannya rapi. Tapi saya sudah pernah bikin aturan yang rapi, lalu hilang.',
          'Bagaimana saya tahu ini bertahan?'
        ],
        press: {
          text: 'Apa yang membuat aturan ini tidak hilang lagi?',
          hint: 'Buat bukti fisik yang terlihat, dan evaluasi bulanan yang ringan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Tempel di depan pintu, bukan di grup saja. Dan setiap akhir bulan, hitung berapa kali air mati dan berapa kali piket kosong. Dua angka itu cukup, Pak, tidak perlu rapat panjang.',
            trust: 26,
            care: 28,
            reply: [
              'Tempel di depan pintu, bukan di grup saja.',
              'Setiap akhir bulan, hitung berapa kali air mati dan berapa kali piket kosong. Dua angka itu cukup, Pak, tidak perlu rapat panjang.'
            ],
            reaction: [
              'Dua angka. Itu tidak merepotkan.',
              'Dan ditempel di pintu, semua yang lewat bisa lihat.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba jalankan sebulan, Pak, lalu evaluasi.',
            trust: 10,
            care: 8,
            reply: [
              'Coba jalankan sebulan, Pak, lalu evaluasi.'
            ],
            reaction: [
              'Evaluasi dengan apa? Kalau tidak dicatat, semua cuma ingatan.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau hilang lagi, ya memang begitu.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau hilang lagi, ya memang begitu.'
            ],
            reaction: [
              'Kalau saya percaya itu, kosan ini sudah tutup dari dulu.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 12. KAVI KAWARIS */
    '12': [
      {
        statement: [
          'Potongan harga untuk tumbler sudah jalan. Tapi cuma sedikit yang bawa.',
          'Pelanggan bilang ribet, dan saya rugi kalau terus memberi diskon.',
          'Saya tidak mau program lingkungan yang malah menggerus margin.'
        ],
        press: {
          text: 'Bagaimana membuat pelanggan mau tanpa membuat Kavi rugi?',
          hint: 'Jangan andalkan diskon. Ubah kebiasaan lewat hal yang sudah tersedia di cafe.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan andalkan diskon, Bang. Ubah default-nya: untuk pelanggan tetap, sediakan cup yang bisa dipakai ulang dan disimpan di cafe. Yang sudah punya cup di sini, hampir selalu pakai.',
            trust: 22,
            care: 26,
            reply: [
              'Jangan andalkan diskon, Bang. Ubah default-nya.',
              'Untuk pelanggan tetap, sediakan cup yang bisa dipakai ulang dan disimpan di cafe. Yang sudah punya cup di sini, hampir selalu pakai.'
            ],
            reaction: [
              'Cup simpanan. Itu tidak menggerus margin.',
              'Tapi saya butuh tempat menyimpannya.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin diskonnya dikurangi, Bang, biar tidak rugi.',
            trust: 12,
            care: 10,
            reply: [
              'Mungkin diskonnya dikurangi, Bang, biar tidak rugi.'
            ],
            reaction: [
              'Kalau diskonnya dikurangi, yang sudah bawa tumbler malah kecewa.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau pelanggannya pelit, ya tidak usah repot.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau pelanggannya pelit, ya tidak usah repot.'
            ],
            reaction: [
              'Mereka bukan pelit. Mereka cuma tidak terbiasa. Beda hal.'
            ]
          }
        ]
      },
      {
        statement: [
          'Cup simpanan. Tapi siapa yang mau mencuci semua itu?',
          'Barista saya sudah sibuk, antrean pagi tidak bisa diganggu.',
          'Saya tidak mau menambah kerja yang tidak dibayar.'
        ],
        press: {
          text: 'Bagaimana mencuci tanpa menambah beban barista?',
          hint: 'Mulai dari jumlah kecil, gabungkan dengan rutinitas cuci yang sudah ada.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Mulai dari sepuluh cup saja, Bang, untuk pelanggan tetap. Cuci bareng gelas yang sudah ada, tidak perlu mesin baru. Kalau berhasil, baru ditambah.',
            trust: 24,
            care: 28,
            reply: [
              'Mulai dari sepuluh cup saja, Bang, untuk pelanggan tetap.',
              'Cuci bareng gelas yang sudah ada, tidak perlu mesin baru. Kalau berhasil, baru ditambah.'
            ],
            reaction: [
              'Sepuluh cup, dicuci bareng gelas biasa. Itu masuk akal.',
              'Kalau gagal, saya tidak rugi banyak.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin cuci bareng gelas biasa saja, Bang.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin cuci bareng gelas biasa saja, Bang.'
            ],
            reaction: [
              'Bareng gelas biasa, tapi jumlahnya bisa jadi banyak kalau semua ikut.'
            ]
          },
          {
            quality: 'weak',
            text: 'Ya sudah, kalau repot, pakai cup sekali pakai terus.',
            trust: -8,
            care: 0,
            reply: [
              'Ya sudah, kalau repot, pakai cup sekali pakai terus.'
            ],
            reaction: [
              'Berarti kita kembali ke awal. Kamu tadi bilang cup itu masalah.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu bikin ini terdengar mudah. Tapi cafe ini hidup dari suasana, bukan slogan lingkungan.',
          'Kalau pelanggan merasa diajar-ajari, mereka tidak kembali.',
          'Bagaimana saya menjaga itu?'
        ],
        press: {
          text: 'Bagaimana menjaga suasana sambil tetap berubah?',
          hint: 'Jadikan perubahan bagian dari pengalaman dan rasa memiliki, bukan pengurangan layanan.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jadikan bagian dari suasana, Bang: rak cup pelanggan tetap di dekat bar, dengan nama mereka. Itu bukan slogan, itu rasa memiliki. Pelanggan datang bukan cuma untuk kopi, tapi untuk tempatnya.',
            trust: 26,
            care: 28,
            reply: [
              'Jadikan bagian dari suasana, Bang: rak cup pelanggan tetap di dekat bar, dengan nama mereka.',
              'Itu bukan slogan, itu rasa memiliki. Pelanggan datang bukan cuma untuk kopi, tapi untuk tempatnya.'
            ],
            reaction: [
              'Rak dengan nama. Itu justru bikin mereka balik.',
              'Saya bisa mulai dari pelanggan yang paling sering datang.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba pelan-pelan saja, Bang, jangan mengubah suasana.',
            trust: 10,
            care: 8,
            reply: [
              'Coba pelan-pelan saja, Bang, jangan mengubah suasana.'
            ],
            reaction: [
              'Pelan-pelan tanpa arah cuma jadi ragu-ragu.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau takut merusak suasana, ya jangan berubah.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau takut merusak suasana, ya jangan berubah.'
            ],
            reaction: [
              'Saya tidak takut berubah. Saya takut kehilangan pelanggan karena cara yang salah.'
            ]
          }
        ]
      }
    ],

    /* --------------------------------------------------------------- 13. DISTI FADRI */
    '13': [
      {
        statement: [
          'Liputan pasar sudah saya buat. Tapi editor minta angle yang lebih heboh.',
          'Katanya biar dibaca.',
          'Kalau saya tolak, liputannya tidak naik.'
        ],
        press: {
          text: 'Bagaimana menjaga akurasi saat editor minta lebih heboh?',
          hint: 'Akui tekanan editor. Cari cara memenuhi daya tarik tanpa memelintir fakta.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Beri yang heboh tapi benar: satu keluarga, satu angka, satu akibat. Editor butuh pembuka yang kuat, bukan fakta yang dipelintir. Dua hal itu bisa jalan bersama.',
            trust: 22,
            care: 24,
            reply: [
              'Beri yang heboh tapi benar: satu keluarga, satu angka, satu akibat.',
              'Editor butuh pembuka yang kuat, bukan fakta yang dipelintir. Dua hal itu bisa jalan bersama.'
            ],
            reaction: [
              'Satu keluarga, satu angka, satu akibat. Itu bisa jadi pembuka.',
              'Saya masih harus meyakinkan editor, tapi setidaknya ada jalan.'
            ]
          },
          {
            quality: 'okay',
            text: 'Coba tawar sedikit ke editor, Kak.',
            trust: 12,
            care: 10,
            reply: [
              'Coba tawar sedikit ke editor, Kak.'
            ],
            reaction: [
              'Menawar tanpa alternatif biasanya kalah.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau editor minta heboh, ya turuti saja.',
            trust: -8,
            care: 0,
            reply: [
              'Kalau editor minta heboh, ya turuti saja.'
            ],
            reaction: [
              'Itu persis yang saya takutkan jadi alat propaganda. Kamu menyuruh saya jadi apa yang saya benci.'
            ]
          }
        ]
      },
      {
        statement: [
          'Oke. Tapi setelah berita naik, apa yang berubah?',
          'Banyak liputan lingkungan selesai jadi tontonan, lalu dilupakan.',
          'Saya sudah lelah menulis hal yang sama tiap tahun.'
        ],
        press: {
          text: 'Bagaimana membuat liputan berujung pada perubahan?',
          hint: 'Sertakan langkah yang bisa dilakukan pembaca, plus saluran tindak lanjut.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Tutup dengan satu langkah yang bisa dilakukan pembaca hari itu, dan satu nomor yang bisa dihubungi. Berita yang memberi jalan keluar lebih mungkin diingat daripada berita yang hanya membuat marah.',
            trust: 24,
            care: 28,
            reply: [
              'Tutup dengan satu langkah yang bisa dilakukan pembaca hari itu, dan satu nomor yang bisa dihubungi.',
              'Berita yang memberi jalan keluar lebih mungkin diingat daripada berita yang hanya membuat marah.'
            ],
            reaction: [
              'Jalan keluar. Bukan cuma kemarahan.',
              'Itu juga bikin beritanya punya ekor, bukan cuma ramai sehari.'
            ]
          },
          {
            quality: 'okay',
            text: 'Mungkin tambahkan imbauan di akhir berita.',
            trust: 12,
            care: 12,
            reply: [
              'Mungkin tambahkan imbauan di akhir berita.'
            ],
            reaction: [
              'Imbauan tanpa nomor dan tanpa langkah jelas cuma jadi kalimat penutup.'
            ]
          },
          {
            quality: 'weak',
            text: 'Tugas jurnalis kan cuma melaporkan, bukan mengubah.',
            trust: -8,
            care: 0,
            reply: [
              'Tugas jurnalis kan cuma melaporkan, bukan mengubah.'
            ],
            reaction: [
              'Kalau saya percaya itu, saya sudah berhenti jadi jurnalis dari dulu.'
            ]
          }
        ]
      },
      {
        statement: [
          'Kamu tahu, saya sudah lama tidak percaya bahwa tulisan bisa mengubah apa pun.',
          'Bagaimana saya tahu ini bukan idealisme anak muda?'
        ],
        press: {
          text: 'Bukti apa yang bisa Disti lihat dari liputannya?',
          hint: 'Ukur respons nyata, bukan jumlah tontonan. Satu orang yang bertindak lebih berarti.'
        },
        choices: [
          {
            quality: 'strong',
            text: 'Jangan ukur dari tontonan, ukur dari yang bergerak: ada yang menghubungi nomor itu, ada yang mulai memilah. Satu orang saja yang bertindak sudah lebih dari seribu tontonan.',
            trust: 26,
            care: 28,
            reply: [
              'Jangan ukur dari tontonan, ukur dari yang bergerak: ada yang menghubungi nomor itu, ada yang mulai memilah.',
              'Satu orang saja yang bertindak sudah lebih dari seribu tontonan.'
            ],
            reaction: [
              'Satu orang yang bergerak. Itu bisa saya lacak.',
              'Baik. Saya akan minta nomor itu dicantumkan di berita.'
            ]
          },
          {
            quality: 'okay',
            text: 'Kita lihat saja respons pembacanya nanti.',
            trust: 10,
            care: 8,
            reply: [
              'Kita lihat saja respons pembacanya nanti.'
            ],
            reaction: [
              'Respons tanpa ukuran jelas nanti cuma jadi komentar di kolom bawah.'
            ]
          },
          {
            quality: 'weak',
            text: 'Kalau tidak ada yang berubah, ya memang sia-sia.',
            trust: -10,
            care: 0,
            reply: [
              'Kalau tidak ada yang berubah, ya memang sia-sia.'
            ],
            reaction: [
              'Kamu baru saja membenarkan rasa pesimis saya. Itu bukan bantuan.'
            ]
          }
        ]
      }
    ]
  };
})();
