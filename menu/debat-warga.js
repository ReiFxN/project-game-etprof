/* ============================================================================
   debat-warga.js — isi debat untuk warga pemberi quest.

   Debat konfrontasi bawaan (debate-data.js) berisi lawan-lawan cerita
   (babak 1-13). Warga quest tidak punya babak cerita, jadi isi debat mereka
   ditulis terpisah di sini dan diserahkan ke debate.js lewat opsi `data`.
   Tipenya "Warga": tidak menambah hitungan babak cerita dan tidak menggeser
   hari, dan koinnya dihitung dari jumlah jawaban tepat (bukan selalu penuh).

   Enam warga, dua tahap quest:
     tahap 1 (hari 1): agus (warga sekitar), remi (petugas kebersihan),
                       rian (pedagang bazar)
     tahap 2 (hari 2): tatang (pemuda karang taruna), mamak (warga),
                       ilham (panitia festival)

   Potret memakai berkas gambar warga sendiri: `debat-<id>.png` (kanvas
   1920 x 1080, warga di kanan bawah) untuk layar debat, dan `potret-<id>.png`
   (kanvas 1080 x 1920, dada sampai paha) untuk objek NPQuest_Bust di dialog.
   ========================================================================== */
(function () {
  'use strict';

  window.GALAGAK_DEBAT_WARGA = {
    /* -------------------------------------------------------- Pak Agus */
    agus: {
      name: 'Pak Agus',
      type: 'Naturalis',
      job: 'Warga Sekitar',
      portrait: 'assets/images/debat-agus.png',
      quote: 'Sungai ini sudah kotor sejak lama. Petugas sudah membersihkannya berkali-kali, tapi sampah selalu kembali. Jadi untuk apa kita repot?',
      threshold: 45,
      // Menyambung dialog Pak Agus: ia baru saja menantang Kevin membuktikan
      // bahwa menjaga sungai tidak percuma.
      opening: [
        'Jadi kamu benar-benar mau membuktikan bahwa sungai ini bisa lebih baik?',
        'Baiklah. Tapi saya tidak mau mendengar janji kosong, Nak.'
      ],
      rounds: [
        {
          statement: [
            'Sungai ini sudah kotor sejak lama, bukan cuma sejak kemarin.',
            'Petugas kebersihan sudah berkali-kali membersihkannya, tapi sampah selalu kembali.',
            'Jadi kenapa kita harus repot-repot menjaga sungai kalau pada akhirnya akan kotor lagi?'
          ],
          press: {
            text: 'Bagaimana menjawab anggapan bahwa menjaga sungai itu sia-sia?',
            hint: 'Jangan bantah bahwa sungai memang sudah lama kotor. Akui itu, lalu tunjukkan bahwa membersihkan tanpa mengubah kebiasaan membuang memang selalu gagal.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Betul, Pak, sungai ini sudah kotor lama. Justru karena itu, membersihkan tanpa mengubah kebiasaan membuang hanya mengulang pekerjaan yang sama. Yang kita jaga bukan bersih sekali, tapi supaya sampah baru tidak terus masuk.',
              trust: 22,
              care: 24,
              reply: [
                'Betul, Pak, sungai ini sudah kotor lama.',
                'Membersihkan tanpa mengubah kebiasaan membuang hanya mengulang pekerjaan yang sama. Yang kita jaga supaya sampah baru tidak terus masuk.'
              ],
              reaction: [
                'Hmm... jadi bukan soal sekali bersih, ya.',
                'Tapi mengubah kebiasaan orang itu susah.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya kalau kita mulai sekarang, keadaannya tidak tambah parah, Pak.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya kalau kita mulai sekarang, keadaannya tidak tambah parah, Pak.'
              ],
              reaction: [
                'Tidak tambah parah itu sudah sesuatu.',
                'Tapi saya belum yakin itu cukup.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak sudah menyerah, memang tidak ada gunanya.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bapak sudah menyerah, memang tidak ada gunanya.'
              ],
              reaction: [
                'Nah, begitu saja kamu menyalahkan saya.'
              ]
            }
          ]
        },
        {
          statement: [
            'Dulu petugas datang, bersihkan, lalu foto. Seminggu kemudian sampahnya balik lagi.',
            'Karena yang membuang sampahnya tidak pernah berhenti.',
            'Kamu mau menyalahkan siapa?'
          ],
          press: {
            text: 'Siapa yang harus berubah lebih dulu?',
            hint: 'Jangan menunjuk satu pihak sebagai penyebab. Tunjukkan bahwa permukiman dan lapak bazar sama-sama menyumbang, dan keduanya harus berhenti bersamaan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bukan menyalahkan satu orang, Pak. Sampah datang dari selokan permukiman dan dari lapak bazar yang tutup sore. Kalau hanya hulu yang berubah, hilir tetap mengirim; kalau hanya hilir, hulu tetap mengalirkan. Dua-duanya harus berhenti bersamaan.',
              trust: 22,
              care: 24,
              reply: [
                'Bukan menyalahkan satu orang, Pak.',
                'Sampah datang dari selokan permukiman dan dari lapak bazar. Kalau hanya satu pihak yang berubah, yang lain tetap mengirim.'
              ],
              reaction: [
                'Hulu dan hilir... belum pernah ada yang bicara begitu.',
                'Tapi memulai bersamaan itu tidak mudah.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin sebaiknya mulai dari warga yang paling dekat sungai dulu, Pak.',
              trust: 10,
              care: 12,
              reply: [
                'Mungkin sebaiknya mulai dari warga yang paling dekat sungai dulu, Pak.'
              ],
              reaction: [
                'Itu saya. Jadi saya yang disalahkan duluan?'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya dari orang-orang yang membuang sampah itu, Pak.',
              trust: -8,
              care: 0,
              reply: [
                'Ya dari orang-orang yang membuang sampah itu, Pak.'
              ],
              reaction: [
                'Mudah sekali menunjuk orang lain.'
              ]
            }
          ]
        },
        {
          statement: [
            'Menurut saya percuma. Selama masih ada satu orang yang membuang, sungai ini tetap kotor.',
            'Jadi untuk apa saya ikut repot?'
          ],
          press: {
            text: 'Apa yang salah dari cara berpikir "semua atau tidak sama sekali"?',
            hint: 'Tunjukkan bahwa sebagian perbaikan tetap berarti, dan bandingkan hasilnya dengan angka yang bisa dilihat warga, bukan janji.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Kalau seratus orang membuang dan lima puluh berhenti, sampahnya sudah berkurang separuh, Pak. Bukan bersih total, tapi anak-anak tidak lagi bermain di pinggir yang penuh plastik. Yang benar-benar percuma itu kalau semua orang menunggu yang lain berhenti dulu.',
              trust: 24,
              care: 26,
              reply: [
                'Kalau seratus orang membuang dan lima puluh berhenti, sampahnya sudah berkurang separuh, Pak.',
                'Yang percuma itu justru kalau semua orang menunggu yang lain berhenti dulu.'
              ],
              reaction: [
                'Separuh... saya belum pernah menghitung begitu.',
                'Tapi yang berhenti harus tetap dihitung, kalau tidak ya sia-sia.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya usaha kita mengurangi, Pak. Tidak harus langsung bersih.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya usaha kita mengurangi, Pak. Tidak harus langsung bersih.'
              ],
              reaction: [
                'Mengurangi boleh. Tapi saya tidak mau repot tanpa hasil.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak tetap berpikir begitu, ya sampai kapan pun tidak berubah.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bapak tetap berpikir begitu, ya sampai kapan pun tidak berubah.'
              ],
              reaction: [
                'Jadi sekarang saya yang menghalangi?'
              ]
            }
          ]
        },
        {
          statement: [
            'Tadi kamu bilang usaha kita bisa membuat sungai ini lebih baik.',
            'Buktinya apa? Saya tidak mau ikut repot hanya karena kata orang.'
          ],
          press: {
            text: 'Bukti seperti apa yang bisa dilihat warga sendiri?',
            hint: 'Tawarkan bukti yang bisa diukur warga sendiri: jumlah karung tiap Sabtu, satu titik yang sama, catatan terbuka. Jangan menjanjikan hasil besar.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Kita ambil satu titik di jembatan, Pak. Setiap Sabtu kita hitung karung yang diangkat dan catat di papan. Sebulan lagi warga bisa lihat sendiri angkanya turun atau tidak. Kalau tidak turun, kita ganti caranya.',
              trust: 24,
              care: 26,
              reply: [
                'Kita ambil satu titik di jembatan, Pak. Setiap Sabtu kita hitung karung yang diangkat dan catat di papan.',
                'Sebulan lagi warga lihat sendiri angkanya. Kalau tidak turun, kita ganti caranya.'
              ],
              reaction: [
                'Satu titik, satu papan, dihitung tiap Sabtu.',
                'Itu bisa saya lihat sendiri. Bukan janji.'
              ]
            },
            {
              quality: 'okay',
              text: 'Kita coba hitung-hitung dulu, Pak, biar kelihatan.',
              trust: 12,
              care: 12,
              reply: [
                'Kita coba hitung-hitung dulu, Pak, biar kelihatan.'
              ],
              reaction: [
                'Hitung dulu boleh. Tapi jangan cuma di kertas.'
              ]
            },
            {
              quality: 'weak',
              text: 'Percaya saja dulu, Pak. Nanti juga kelihatan.',
              trust: -6,
              care: 0,
              reply: [
                'Percaya saja dulu, Pak. Nanti juga kelihatan.'
              ],
              reaction: [
                'Percaya saja? Itu yang selalu dikatakan orang.'
              ]
            }
          ]
        },
        {
          statement: [
            'Sekarang kamu masih di sini. Kalau kamu pergi, siapa yang menjaga titik itu?',
            'Saya tidak mau jadi satu-satunya orang yang repot.'
          ],
          press: {
            text: 'Bagaimana menjaga ini tetap jalan setelah Kevin pergi?',
            hint: 'Jadikan urusan warga: giliran, papan terbuka, dan kesepakatan RT. Jangan bergantung pada Kevin.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Kita bawa ke pertemuan RT, Pak: giliran Sabtu dibagi per kepala keluarga, papan catatan ditempel di pos ronda, dan siapa yang bolos tertulis di situ. Kalau saya pergi, aturannya tetap tinggal dan berlaku juga untuk saya kalau saya pulang.',
              trust: 24,
              care: 26,
              reply: [
                'Kita bawa ke pertemuan RT, Pak: giliran Sabtu dibagi per kepala keluarga, papan catatan di pos ronda.',
                'Kalau saya pergi, aturannya tetap tinggal. Berlaku juga untuk saya kalau saya pulang.'
              ],
              reaction: [
                'Kalau ada di papan ronda, semua tetangga tahu.',
                'Dan berlaku juga buat kamu. Itu baru adil.'
              ]
            },
            {
              quality: 'okay',
              text: 'Saya titip ke Pak RT sebelum pergi, Pak.',
              trust: 12,
              care: 12,
              reply: [
                'Saya titip ke Pak RT sebelum pergi, Pak.'
              ],
              reaction: [
                'Titip ke Pak RT... bisa, tapi cepat lupa orang.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau saya pergi, ya terserah warga mau lanjut atau tidak.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau saya pergi, ya terserah warga mau lanjut atau tidak.'
              ],
              reaction: [
                'Jadi ini cuma soal kamu lulus tugas?'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Satu titik di jembatan. Sabtu pertama kita hitung.' },
        { who: 'opponent', text: 'Kalau angkanya tidak turun, saya sendiri yang bilang ke RT.' },
        { who: 'gala', text: 'Sabtu pertama, Pak. Saya ikut angkat.' }
      ],
      fail: 'Agus butuh bukti yang bisa ia lihat sendiri, bukan janji: satu titik di jembatan, angka karung tiap Sabtu, dan aturan RT yang berlaku juga untuk Kevin.'
    },
    /* -------------------------------------------------------- Bang Remi */
    remi: {
      name: 'Bang Remi',
      type: 'Naturalis',
      job: 'Petugas Kebersihan',
      portrait: 'assets/images/debat-remi.png',
      quote: 'Sepuluh tahun aku menyapu tepi sungai ini. Setiap pagi bersih, sore sudah kotor lagi. Jadi untuk apa repot?',
      threshold: 45,
      // Menyambung dialog Bang Remi: ia baru saja menantang Kevin membuktikan
      // bahwa menjaga sungai tidak sia-sia, padahal ia sendiri yang menyapunya
      // setiap hari dan melihat sampah selalu kembali.
      opening: [
        'Baik, aku dengarkan. Tapi aku sudah sepuluh tahun menyapu tepi sungai ini.',
        'Setiap pagi aku bersihkan, sore sudah kotor lagi. Jadi coba jelaskan: kenapa aku harus repot?'
      ],
      rounds: [
        {
          statement: [
            'Aku mulai kerja jadi petugas kebersihan waktu kamu masih kecil.',
            'Setiap pagi aku sapu tepi sungai dan angkat karung-karung yang hanyut.',
            'Besok paginya? Sampah baru sudah ada lagi. Jadi untuk apa susah payah?'
          ],
          press: {
            text: 'Bagaimana menjawab anggapan bahwa membersihkan itu sia-sia?',
            hint: 'Jangan menyangkal pengalamannya. Akui sapuannya memang diulang tiap hari, lalu tunjukkan bedanya: membersihkan sampah lama, mencegah sampah baru masuk.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Betul, Bang, sapuan pagi memang harus diulang. Tapi itu karena sampah barunya masih masuk. Kalau yang membuang berhenti, hasil sapuan pagi tetap bersih sampai besok pagi. Bukan kerja sia-sia, cuma kerja yang belum selesai.',
              trust: 22,
              care: 24,
              reply: [
                'Betul, sapuan pagi memang harus diulang, karena sampah barunya masih masuk.',
                'Kalau yang membuang berhenti, hasil sapuan pagi tetap bersih sampai besok pagi.'
              ],
              reaction: [
                'Jadi yang salah bukan sapuku, tapi sampah yang terus datang.',
                'Hm. Itu baru masuk akal.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya dengan disapu, sungainya tidak tambah parah, Bang.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya dengan disapu, sungainya tidak tambah parah, Bang.'
              ],
              reaction: [
                'Tidak tambah parah itu sudah sesuatu.',
                'Tapi bukan itu yang aku tanyakan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bang Remi sudah pasrah, memang tidak ada gunanya.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bang Remi sudah pasrah, memang tidak ada gunanya.'
              ],
              reaction: [
                'Pasrah? Aku yang tiap pagi turun ke air, kamu yang bilang pasrah.'
              ]
            }
          ]
        },
        {
          statement: [
            'Sampah itu datang dari dua arah: permukiman di hulu, dan lapak bazar yang tutup sore.',
            'Warga hulu bilang itu urusan bazar. Penjual bazar bilang itu urusan warga hulu.',
            'Aku di tengah, jadi yang bersih-bersih terus aku. Adil, tidak?'
          ],
          press: {
            text: 'Siapa yang harus berubah lebih dulu?',
            hint: 'Jangan memilih satu pihak. Tunjukkan bahwa keduanya harus berhenti bersamaan, dan petugas tidak boleh jadi penampung semua kesalahan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Tidak adil, Bang, dan itu bukan salah Bang Remi. Kalau hanya hulu yang berubah, bazar tetap mengirim; kalau hanya bazar, hulu tetap mengalirkan. Dua-duanya berhenti bersamaan, dan yang berhenti kita catat supaya tidak ada yang bisa menuding lagi.',
              trust: 22,
              care: 24,
              reply: [
                'Tidak adil, Bang. Ini bukan salah Bang Remi.',
                'Hulu dan bazar harus berhenti bersamaan, dan yang berhenti kita catat.'
              ],
              reaction: [
                'Dicatat... jadi ada buktinya, bukan cuma saling tunjuk.',
                'Itu baru adil.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin mulai dari yang paling dekat sungai dulu, Bang.',
              trust: 10,
              care: 12,
              reply: [
                'Mungkin mulai dari yang paling dekat sungai dulu, Bang.'
              ],
              reaction: [
                'Boleh dicoba. Tapi yang di hulu tetap kirim sampah.'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya namanya juga sudah tugas Bang Remi membersihkan.',
              trust: -10,
              care: 0,
              reply: [
                'Ya namanya juga sudah tugas Bang Remi membersihkan.'
              ],
              reaction: [
                'Tugasku membersihkan, bukan menanggung sampah semua orang.'
              ]
            }
          ]
        },
        {
          statement: [
            'Tapi aku cuma petugas kebersihan. Bukan RT, bukan lurah.',
            'Aku tidak bisa melarang orang membuang sampah.',
            'Paling yang bisa aku lakukan: memungut, lalu diam.'
          ],
          press: {
            text: 'Apa yang bisa dilakukan seorang petugas kebersihan?',
            hint: 'Ia tidak butuh jabatan untuk berbuat sesuatu. Beri peran yang hanya bisa ia lakukan: catatan harian yang tidak bisa dibantah siapa pun.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bang Remi tidak perlu melarang siapa pun. Cukup catat: tiap pagi berapa karung yang Bang angkat, dan dari arah mana sampahnya paling banyak. Catatan itu tidak bisa dibantah RT maupun lurah, dan jadi dasar aturan yang berlaku juga untuk saya.',
              trust: 24,
              care: 26,
              reply: [
                'Bang Remi tidak perlu melarang siapa pun.',
                'Cukup catat tiap pagi: berapa karung, dan dari arah mana sampahnya paling banyak. Catatan itu jadi dasar aturan, juga untuk saya.'
              ],
              reaction: [
                'Catatan yang tidak bisa dibantah... itu bisa aku tulis di buku kerja.',
                'Dan tidak ada yang bisa bilang aku cuma memungut.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya Bang Remi bisa menegur kalau melihat ada yang membuang.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya Bang Remi bisa menegur kalau melihat ada yang membuang.'
              ],
              reaction: [
                'Menegur satu orang, besok dia buang lagi di tempat lain.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau tidak berani menegur, ya memang tidak akan berubah.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau tidak berani menegur, ya memang tidak akan berubah.'
              ],
              reaction: [
                'Aku yang tiap pagi masuk ke air, kamu bilang tidak berani.'
              ]
            }
          ]
        },
        {
          statement: [
            'Kamu bicara soal bukti. Tapi janji sudah banyak yang datang ke sini.',
            'Pejabat datang, foto-foto, lalu pergi. Sampahnya tetap ada.',
            'Apa bedanya kamu dengan mereka?'
          ],
          press: {
            text: 'Bukti seperti apa yang bisa dipercaya Bang Remi?',
            hint: 'Jangan menjanjikan hasil besar. Tawarkan uji kecil yang bisa ia hitung sendiri dalam waktu singkat, dan siap mengakui kalau gagal.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bedanya bisa dihitung. Satu minggu, satu bentang sungai di depan bazar: karung dihitung tiap pagi, sebelum dan sesudah kita ajak penjual serta warga hulu berhenti membuang. Kalau angkanya tidak turun, janji saya yang salah, bukan sapuan Bang Remi.',
              trust: 22,
              care: 24,
              reply: [
                'Bedanya bisa dihitung. Satu minggu, satu bentang sungai di depan bazar.',
                'Karung dihitung tiap pagi. Kalau angkanya tidak turun, janji saya yang salah, bukan sapuan Bang.'
              ],
              reaction: [
                'Satu minggu. Angka yang aku hitung sendiri.',
                'Kalau tidak turun, kamu yang mengaku salah di depan warga?'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya saya tidak pergi setelah foto, Bang. Saya tinggal di sini.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya saya tidak pergi setelah foto, Bang. Saya tinggal di sini.'
              ],
              reaction: [
                'Tinggal di sini... itu sudah lebih dari yang lain.',
                'Tapi aku tetap mau melihat angkanya.'
              ]
            },
            {
              quality: 'weak',
              text: 'Paling tidak saya sudah berusaha, Bang.',
              trust: -6,
              care: 0,
              reply: [
                'Paling tidak saya sudah berusaha, Bang.'
              ],
              reaction: [
                'Usaha tanpa angka itu yang sudah sepuluh tahun aku lihat.'
              ]
            }
          ]
        },
        {
          statement: [
            'Baik. Tapi kalau angka itu tidak turun setelah seminggu, aku akan bilang di depan warga: usaha ini percuma.',
            'Kamu masih mau?',
            'Dan aku tidak akan menutupi apa pun supaya kelihatan bagus.'
          ],
          press: {
            text: 'Apakah Kevin menerima uji itu apa adanya?',
            hint: 'Terima hasilnya, termasuk kalau gagal. Jangan minta angka dirapikan, dan minta catatan itu dibacakan di depan warga.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Mau, Bang. Angkanya apa adanya, gagal pun saya yang mengaku di depan warga. Yang saya minta cuma satu: catatan itu dibacakan di bazar, supaya semua yang membuang sampah mendengar sendiri.',
              trust: 24,
              care: 26,
              reply: [
                'Mau, Bang. Angkanya apa adanya, dan kalau gagal saya yang mengaku di depan warga.',
                'Catatan itu dibacakan di bazar, supaya yang membuang sampah mendengar sendiri.'
              ],
              reaction: [
                'Sepakat. Aku mulai besok pagi.',
                'Dan kamu ikut mengangkat karungnya, bukan cuma mencatat.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mau, Bang. Yang penting kita mulai dulu.',
              trust: 12,
              care: 12,
              reply: [
                'Mau, Bang. Yang penting kita mulai dulu.'
              ],
              reaction: [
                'Mulai dulu boleh. Tapi angka tetap aku catat.'
              ]
            },
            {
              quality: 'weak',
              text: 'Jangan dibacakan di depan warga, Bang. Nanti malu.',
              trust: -10,
              care: 0,
              reply: [
                'Jangan dibacakan di depan warga, Bang. Nanti malu.'
              ],
              reaction: [
                'Malu itu justru yang membuat orang berhenti membuang.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Besok pagi, pukul enam. Bawa sarung tangan, bukan janji.' },
        { who: 'opponent', text: 'Angka pertama kita hitung berdua, lalu dibacakan di bazar.' },
        { who: 'gala', text: 'Pukul enam, Bang. Saya yang angkat karungnya.' }
      ],
      fail: 'Remi hanya percaya pada angka yang ia hitung sendiri. Tanpa catatan harian, uji seminggu, dan kesediaan mengakui kegagalan di depan warga, ia tetap menganggap semua ini kerja yang diulang tanpa hasil.'
    },

    /* ------------------------------------------------------------- Rian */
    rian: {
      name: 'Rian',
      type: 'Konservator',
      job: 'Pedagang',
      portrait: 'assets/images/debat-rian.png',
      quote: 'Saya sudah bayar iuran kebersihan tiap bulan. Kalau masih ada sampah, itu urusan petugas, bukan saya.',
      threshold: 45,
      // Menyambung dialog Rian: ia baru saja menantang Kevin menjelaskan apa lagi
      // yang harus dilakukan pedagang, setelah sepanjang percakapan berpegang
      // pada "saya sudah bayar iuran".
      opening: [
        'Jadi kamu mau menjelaskan? Silakan.',
        'Tapi saya sudah bilang: saya bayar iuran. Jangan harap saya berubah pikiran.'
      ],
      rounds: [
        {
          statement: [
            'Kamu dengar sendiri: saya sudah bayar iuran kebersihan tiap bulan.',
            'Setiap bulan, tanpa pernah telat. Jadi kewajiban saya sudah selesai.',
            'Kalau masih ada sampah, itu bukan urusan saya lagi.'
          ],
          press: {
            text: 'Apa sebenarnya yang dibayar oleh iuran kebersihan?',
            hint: 'Jangan bilang iurannya tidak berguna. Akui uangnya dipakai, lalu tunjukkan batasnya: iuran membayar pengangkutan, bukan sampah yang tidak pernah masuk tempat sampah.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Iuran Bapak memang dipakai, Pak. Tapi iuran itu membayar pengangkutan dan upah petugasnya, bukan menggantikan pekerjaan memindahkan sampah dari belakang lapak ke tempat sampah. Petugas hanya mengangkut yang sudah ada di tempatnya. Kalau sampahnya masih berserakan di belakang lapak, tidak ada yang bisa diangkut.',
              trust: 22,
              care: 24,
              reply: [
                'Iuran saya memang dipakai, Pak. Tapi itu untuk pengangkutan dan upah petugasnya.',
                'Petugas cuma mengangkut yang sudah ada di tempat sampah. Kalau masih berserakan di belakang lapak, tidak ada yang bisa diangkut.'
              ],
              reaction: [
                'Jadi yang saya bayar itu angkutnya, bukan beres-beresnya.',
                'Hm. Itu belum pernah ada yang bilang.'
              ]
            },
            {
              quality: 'okay',
              text: 'Iuran itu untuk petugasnya, Pak. Tapi sampah tetap harus sampai ke tempat sampah dulu.',
              trust: 12,
              care: 10,
              reply: [
                'Iuran itu untuk petugasnya, Pak. Tapi sampah tetap harus sampai ke tempat sampah dulu.'
              ],
              reaction: [
                'Sampai ke tempat sampah... itu bagian saya, ya.',
                'Tapi tetap saja terasa menambah kerja.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak merasa sudah bayar, ya sudah. Tidak ada yang bisa saya bilang.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bapak merasa sudah bayar, ya sudah. Tidak ada yang bisa saya bilang.'
              ],
              reaction: [
                'Nah, begitu saja tidak bisa. Kamu yang datang, tapi kamu yang menyerah.'
              ]
            }
          ]
        },
        {
          statement: [
            'Sampah dari pasar sampai ke sungai? Masa iya.',
            'Saluran di belakang lapak itu kecil, paling juga tersumbat.',
            'Dan bukan saya saja yang berjualan di sini. Kenapa saya yang disalahkan?'
          ],
          press: {
            text: 'Bagaimana sampah pasar bisa sampai ke sungai?',
            hint: 'Bukan soal menyalahkan satu lapak. Jelaskan alirannya: saluran di belakang lapak menyambung ke selokan besar, lalu ke sungai, dan hujan hanya mempercepat.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Saya tidak menuduh lapak Bapak, Pak. Saluran di belakang lapak ini menyambung ke selokan besar, dan selokan itu bermuara di sungai. Begitu hujan, sampah yang menumpuk di saluran ikut terbawa. Jadi bukan soal siapa yang paling banyak membuang, tapi salurannya satu dan ujungnya sama.',
              trust: 22,
              care: 24,
              reply: [
                'Saya tidak menuduh lapak Bapak, Pak. Saluran di belakang sini menyambung ke selokan besar, dan selokan itu bermuara di sungai.',
                'Begitu hujan, sampah yang menumpuk di saluran ikut terbawa. Salurannya satu, ujungnya sama.'
              ],
              reaction: [
                'Salurannya satu... jadi semua lapak lewat situ.',
                'Itu masuk akal. Saya kira airnya berhenti di belakang saja.'
              ]
            },
            {
              quality: 'okay',
              text: 'Kalau salurannya tersumbat, airnya pasti meluap ke jalan, Pak. Dan ujung saluran ini sungai.',
              trust: 12,
              care: 10,
              reply: [
                'Kalau salurannya tersumbat, airnya pasti meluap ke jalan, Pak. Dan ujung saluran ini sungai.'
              ],
              reaction: [
                'Meluap ke jalan itu memang sering.',
                'Tapi saya tetap tidak mau disalahkan sendirian.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau bukan dari pasar, lalu dari mana? Semua orang bilang dari pasar.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau bukan dari pasar, lalu dari mana? Semua orang bilang dari pasar.'
              ],
              reaction: [
                'Jadi kamu juga cuma ikut kata orang.',
                'Kalau begitu, saya tidak perlu mendengar sisanya.'
              ]
            }
          ]
        },
        {
          statement: [
            'Jangan semua urusan dibebankan kepada pedagang.',
            'Saya buka lapak jam lima pagi, tutup jam lima sore. Sudah capek.',
            'Mana waktu untuk mengurusi sampah?'
          ],
          press: {
            text: 'Bagian mana yang memang hanya bisa dilakukan pedagang?',
            hint: 'Jangan menambah pekerjaan baru. Tunjukkan bagian kecil yang hanya bisa dilakukan pemilik lapak — memisahkan, menutup wadah, tidak menyapu ke saluran — dan itu justru mengurangi kerja petugas.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Saya tidak minta Bapak mengangkut sampah. Yang hanya bisa Bapak lakukan cuma tiga: pisahkan plastik dari sisa dagangan, tutup wadahnya, dan jangan menyapu sisanya ke saluran. Itu tidak menambah jam kerja, malah mengurangi yang harus diangkut petugas, dan iuran bisa lebih murah.',
              trust: 22,
              care: 24,
              reply: [
                'Saya tidak minta Bapak mengangkut sampah. Yang hanya bisa Bapak lakukan cuma tiga: pisahkan plastik, tutup wadahnya, dan jangan menyapu sisanya ke saluran.',
                'Tidak menambah jam kerja, malah mengurangi yang harus diangkut petugas.'
              ],
              reaction: [
                'Tiga hal, dan tidak ada yang menambah jam buka lapak.',
                'Kalau iurannya bisa lebih murah, pedagang lain juga mau.'
              ]
            },
            {
              quality: 'okay',
              text: 'Paling tidak, jangan menyapu sisanya ke saluran, Pak. Sisanya biar petugas.',
              trust: 12,
              care: 10,
              reply: [
                'Paling tidak, jangan menyapu sisanya ke saluran, Pak. Sisanya biar petugas.'
              ],
              reaction: [
                'Menyapu ke saluran itu memang paling cepat.',
                'Tapi boleh dicoba berhenti.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau semua pedagang beralasan capek, sampahnya tidak akan pernah beres.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau semua pedagang beralasan capek, sampahnya tidak akan pernah beres.'
              ],
              reaction: [
                'Capek itu bukan alasan, katamu? Coba kamu jaga lapak dari jam lima pagi.'
              ]
            }
          ]
        },
        {
          statement: [
            'Baik, misalnya saya mau. Apa lagi yang harus kami lakukan?',
            'Jangan yang muluk-muluk. Saya tidak punya modal untuk itu.',
            'Dan jangan sampai dagangan saya terganggu.'
          ],
          press: {
            text: 'Langkah apa yang masuk akal untuk pedagang?',
            hint: 'Tawarkan satu langkah bersama yang murah dan tidak mengganggu dagangan: satu tempat sampah bersama di depan deretan lapak, bertutup, diurus bergiliran.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Satu tempat sampah bersama di depan deretan lapak, Pak. Bertutup, diurus bergiliran tiap hari, dan petugas tinggal mengangkut. Tidak perlu modal besar, tidak makan tempat dagangan, dan tidak ada lagi alasan "bukan saya saja" karena semuanya memakai tempat yang sama.',
              trust: 22,
              care: 24,
              reply: [
                'Satu tempat sampah bersama di depan deretan lapak, Pak. Bertutup, diurus bergiliran.',
                'Petugas tinggal mengangkut. Tidak perlu modal besar dan tidak makan tempat dagangan.'
              ],
              reaction: [
                'Satu untuk semua lapak, bukan satu per satu.',
                'Kalau begitu biayanya ringan, dan tidak ada yang bisa bilang bukan urusannya.'
              ]
            },
            {
              quality: 'okay',
              text: 'Satu tempat sampah bersama saja dulu, Pak. Kalau penuh, kita atur jadwalnya.',
              trust: 12,
              care: 12,
              reply: [
                'Satu tempat sampah bersama saja dulu, Pak. Kalau penuh, kita atur jadwalnya.'
              ],
              reaction: [
                'Satu dulu boleh. Tapi siapa yang mengurus jadwalnya?'
              ]
            },
            {
              quality: 'weak',
              text: 'Sebaiknya Bapak yang mengatur sendiri. Saya tidak tahu dagangan Bapak.',
              trust: -8,
              care: 0,
              reply: [
                'Sebaiknya Bapak yang mengatur sendiri. Saya tidak tahu dagangan Bapak.'
              ],
              reaction: [
                'Kamu yang datang minta perubahan, tapi semua diserahkan ke saya.'
              ]
            }
          ]
        },
        {
          statement: [
            'Tapi kalau setelah semua ini sampahnya tetap menumpuk, saya yang malu.',
            'Pedagang lain akan bilang saya ikut-ikutan orang baru.',
            'Apa jaminan usaha ini tidak berhenti di tengah jalan?'
          ],
          press: {
            text: 'Bagaimana menjaga agar komitmen ini tidak berhenti?',
            hint: 'Jangan menjanjikan hasil besar. Tawarkan uji singkat yang bisa dihitung sendiri oleh pedagang, dan siap mengakui kalau gagal.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Tidak ada jaminan, Pak. Yang ada cuma hitungan: satu minggu, satu tempat sampah bersama, dan tiap sore kita hitung berapa karung yang diangkut. Kalau angkanya tidak turun, saya yang mengaku salah di depan pedagang lain, bukan Bapak. Kalau turun, Bapak yang bilang ke lapak sebelah.',
              trust: 24,
              care: 26,
              reply: [
                'Tidak ada jaminan, Pak. Yang ada cuma hitungan: satu minggu, satu tempat sampah bersama, dihitung tiap sore.',
                'Kalau angkanya tidak turun, saya yang mengaku salah di depan pedagang lain, bukan Bapak.'
              ],
              reaction: [
                'Kamu yang menanggung malunya, bukan saya.',
                'Baik. Besok saya siapkan tempatnya.'
              ]
            },
            {
              quality: 'okay',
              text: 'Kita coba satu minggu dulu, Pak. Kalau tidak jalan, kita ubah caranya.',
              trust: 12,
              care: 12,
              reply: [
                'Kita coba satu minggu dulu, Pak. Kalau tidak jalan, kita ubah caranya.'
              ],
              reaction: [
                'Seminggu bukan waktu yang lama.',
                'Tapi saya tetap mau lihat angkanya.'
              ]
            },
            {
              quality: 'weak',
              text: 'Saya tidak bisa menjamin apa-apa. Terserah Bapak mau ikut atau tidak.',
              trust: -10,
              care: 0,
              reply: [
                'Saya tidak bisa menjamin apa-apa. Terserah Bapak mau ikut atau tidak.'
              ],
              reaction: [
                'Kalau dari awal sudah lepas tangan, kenapa saya harus ikut?'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Satu tempat sampah di depan deretan lapak. Saya yang urus gilirannya.' },
        { who: 'opponent', text: 'Kalau angkanya turun, saya sendiri yang bilang ke lapak sebelah.' },
        { who: 'gala', text: 'Satu minggu, Pak. Saya ikut hitung tiap sore.' }
      ],
      fail: 'Rian hanya percaya pada pembagian tanggung jawab yang jelas. Tanpa menunjukkan batas iuran, aliran saluran ke sungai, bagian kecil yang hanya bisa dilakukan pedagang, dan uji seminggu yang bisa ia hitung, ia tetap merasa kewajibannya selesai begitu iuran dibayar.'
    },

    /* ================================================== hari 2 (tahap 2) */

    /* ------------------------------------------------------------ Tatang */
    tatang: {
      name: 'Tatang',
      type: 'Cendekia',
      job: 'Pemuda Karang Taruna',
      portrait: 'assets/images/debat-tatang.png',
      quote: 'Tiap sore kami mengangkut sampah bazar. Kalau warga memisah dari lapaknya sendiri, kerja kami jauh lebih ringan.',
      threshold: 45,
      // Menyambung dialog Tatang: ia baru saja menantang Kevin menjelaskan apa
      // untungnya memisah sampah bagi warga, padahal karang taruna hanya
      // beberapa orang dan tidak sanggup mengangkut semuanya sendiri.
      opening: [
        'Oke, aku dengarkan. Tapi aku sudah bilang: kami di karang taruna cuma beberapa orang.',
        'Jelaskan apa untungnya buat warga kalau mereka mau memisah sampah sendiri.'
      ],
      rounds: [
        {
          statement: [
            'Tiap sore kami angkut sampah dari belakang lapak, dan tumpukannya tidak pernah berkurang.',
            'Karena warga membuang semuanya jadi satu: bungkus plastik, sisa kue, daun, semuanya campur.',
            'Kalau dipisah, mereka bilang itu kerja tambahan. Jadi apa untungnya buat mereka?'
          ],
          press: {
            text: 'Apa untungnya memisah sampah bagi warga bazar?',
            hint: 'Jangan minta warga bekerja tanpa hasil. Tunjukkan untung yang langsung terasa: plastik bersih bisa dijual, sisa basah jadi pupuk, dan tidak ada lagi pemilahan di pembuangan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Untungnya ada dua, Bang. Plastik yang sudah bersih bisa kalian jual ke pengepul, dan sisa basah bisa jadi pupuk kebun warga. Yang dipisah dari lapak tidak perlu dipilah lagi di pembuangan, jadi kerja kalian juga berkurang, bukan bertambah.',
              trust: 22,
              care: 24,
              reply: [
                'Plastik bersih bisa dijual, sisa basah jadi pupuk.',
                'Yang dipisah dari lapak tidak perlu dipilah lagi di pembuangan, jadi kerja kami juga berkurang.'
              ],
              reaction: [
                'Jadi warga dapat uang, kami dapat kerja lebih ringan.',
                'Itu baru untung yang bisa dilihat, bukan cuma kata "biar bersih".'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya sampah bazar tidak lagi menumpuk di selokan, Bang.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya sampah bazar tidak lagi menumpuk di selokan, Bang.'
              ],
              reaction: [
                'Itu betul, tapi yang kami minta tiap sore tetap tenaga.',
                'Belum ada yang menjelaskan untungnya untuk warga.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau warga tidak mau repot sedikit, sampahnya ya tidak akan beres.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau warga tidak mau repot sedikit, sampahnya ya tidak akan beres.'
              ],
              reaction: [
                'Jadi kami yang disuruh sabar, warga yang disuruh repot, dan kamu yang menilai.',
                'Bukan begitu caranya ngomong ke orang bazar.'
              ]
            }
          ]
        },
        {
          statement: [
            'Misalnya warga mau memisah. Drumnya taruh di mana?',
            'Bazar ini sempit, deretan lapak berdesakan, tidak ada tempat untuk drum baru.',
            'Dan siapa yang mengosongkannya? Kami juga sudah punya jadwal angkut.'
          ],
          press: {
            text: 'Bagaimana mengatur drum pemisah tanpa menambah beban?',
            hint: 'Jangan usulkan satu drum per lapak. Satu drum bersama per deret, diisi bergiliran, dan dikosongkan satu kali tiap sore sebelum bazar tutup.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Satu drum bersama per deret lapak, Bang, bukan satu per lapak. Dikosongkan sekali tiap sore sebelum bazar tutup, dan jadwalnya ditempel di drum itu sendiri. Kalau drumnya dekat, warga tidak perlu berjalan jauh untuk memisah.',
              trust: 22,
              care: 24,
              reply: [
                'Satu drum bersama per deret, bukan satu per lapak.',
                'Dikosongkan sekali tiap sore sebelum bazar tutup, jadwalnya ditempel di drum itu.'
              ],
              reaction: [
                'Satu drum untuk satu deret, itu masih ada tempatnya.',
                'Dan kalau jadwalnya ditempel, semua orang bisa lihat siapa yang lupa.'
              ]
            },
            {
              quality: 'okay',
              text: 'Satu drum saja dulu di tengah bazar, Bang. Kalau penuh, kita tambah.',
              trust: 12,
              care: 10,
              reply: [
                'Satu drum saja dulu di tengah bazar, Bang. Kalau penuh, kita tambah.'
              ],
              reaction: [
                'Satu drum gampang, tapi yang di ujung deret malas jalan ke tengah.',
                'Boleh dicoba, asal tidak jadi drum yang selalu penuh.'
              ]
            },
            {
              quality: 'weak',
              text: 'Drum dan jadwalnya, kalian di karang taruna yang atur saja, Bang.',
              trust: -8,
              care: 0,
              reply: [
                'Drum dan jadwalnya, kalian di karang taruna yang atur saja, Bang.'
              ],
              reaction: [
                'Kami yang minta bantuan, tapi kami juga yang disuruh mengerjakan semuanya.',
                'Kalau begitu tidak ada yang berubah dari kemarin.'
              ]
            }
          ]
        },
        {
          statement: [
            'Ada satu lagi yang bikin aku ragu.',
            'Warga menganggap kami anak-anak. Kalau kami tegur soal sampah, mereka tersinggung.',
            'Bagaimana menegur warga tanpa bikin mereka marah?'
          ],
          press: {
            text: 'Bagaimana menegur warga tanpa membuatnya tersinggung?',
            hint: 'Jangan menegur orangnya. Mulai dari satu lapak yang mau, tunjukkan hasilnya, lalu biarkan sesama pedagang yang bicara.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Jangan menegur orangnya, Bang. Mulai dari satu lapak yang mau ikut, lalu tunjukkan hasilnya: drumnya penuh plastik bersih, uangnya masuk kas. Lapak sebelah akan bertanya sendiri, dan yang bicara sesama pedagang, bukan anak karang taruna.',
              trust: 22,
              care: 24,
              reply: [
                'Jangan menegur orangnya. Mulai dari satu lapak yang mau ikut, lalu tunjukkan hasilnya.',
                'Plastiknya terjual, uangnya masuk kas. Lapak sebelah akan bertanya sendiri.'
              ],
              reaction: [
                'Jadi kami tidak perlu menegur siapa-siapa.',
                'Contoh satu lapak itu lebih kuat daripada seribu teguran. Itu betul.'
              ]
            },
            {
              quality: 'okay',
              text: 'Tegurnya pelan-pelan saja, Bang. Jangan di depan pembeli.',
              trust: 12,
              care: 12,
              reply: [
                'Tegurnya pelan-pelan saja, Bang. Jangan di depan pembeli.'
              ],
              reaction: [
                'Itu mengurangi malu, tapi tetap saja kami yang menegur.',
                'Belum tentu didengar.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau warga tersinggung, ya biarkan saja. Namanya juga menegur.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau warga tersinggung, ya biarkan saja. Namanya juga menegur.'
              ],
              reaction: [
                'Kalau begitu kami yang dikira sok mengatur.',
                'Sekali lagi begitu, karang taruna tidak akan dilibatkan lagi di bazar.'
              ]
            }
          ]
        },
        {
          statement: [
            'Festival tinggal dua minggu lagi.',
            'Kalau sampai hari itu sampahnya belum berubah, lapangan penuh bungkus plastik dan semua orang menyalahkan panitia.',
            'Padahal panitia bilang kebersihan lapangan bukan tugas mereka. Apa yang harus kami minta?'
          ],
          press: {
            text: 'Apa peran panitia festival dalam mengurangi sampah?',
            hint: 'Minta yang memang wewenang panitia: drum bertanda di titik kumpul, pengumuman dari panggung, dan larangan gelas sekali pakai di area panggung.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Yang bisa diminta cuma tiga, Bang: drum bertanda di tiap titik kumpul, pengumuman dari panggung setiap setengah jam, dan larangan gelas sekali pakai di area panggung. Panitia tidak perlu menyapu, cukup menyediakan tempat dan mengumumkan. Yang mengosongkan tetap kalian.',
              trust: 24,
              care: 24,
              reply: [
                'Tiga hal: drum bertanda di tiap titik kumpul, pengumuman dari panggung, dan larangan gelas sekali pakai di area panggung.',
                'Panitia tidak perlu menyapu, cukup menyediakan tempat dan mengumumkan.'
              ],
              reaction: [
                'Itu masih dalam tugas panitia, jadi susah ditolak.',
                'Kalau pengumumannya dari panggung, warga dengar, bukan cuma kami.'
              ]
            },
            {
              quality: 'okay',
              text: 'Minta panitia sediakan drum saja dulu, Bang. Pengumumannya nanti.',
              trust: 12,
              care: 10,
              reply: [
                'Minta panitia sediakan drum saja dulu, Bang. Pengumumannya nanti.'
              ],
              reaction: [
                'Drum saja masih mungkin. Tapi tanpa pengumuman, drumnya cuma jadi tempat sampah campur.',
                'Setengah jalan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau panitia tidak mau, kalian saja yang bersihkan lapangan.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau panitia tidak mau, kalian saja yang bersihkan lapangan.'
              ],
              reaction: [
                'Kami sudah mengangkut tiap sore, dan sekarang disuruh bersihkan lapangan juga.',
                'Kamu dengar sendiri tadi: kami cuma beberapa orang.'
              ]
            }
          ]
        },
        {
          statement: [
            'Baik, misalnya semuanya jalan.',
            'Tapi kalau gagal, yang disalahkan tetap kami. Warga sudah biasa bilang anak karang taruna cuma bisa bersuara.',
            'Apa yang bisa kami pegang kalau nanti ada yang menuntut?'
          ],
          press: {
            text: 'Bagaimana membuat usaha ini bisa dipertanggungjawabkan?',
            hint: 'Jangan janjikan berhasil. Buat catatan sederhana yang bisa dilihat siapa saja: jumlah karung tiap sore, ditempel di papan bazar, dengan nama pencatatnya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Pegangannya catatan, Bang. Tiap sore kalian catat berapa karung yang diangkut dari tiap deret, lalu ditempel di papan bazar dengan nama pencatatnya. Kalau angkanya turun, itu bukti kalian bekerja. Kalau tidak turun, kalian yang pertama mengaku di rapat warga, bukan menunggu dituduh.',
              trust: 24,
              care: 26,
              reply: [
                'Pegangannya catatan. Tiap sore catat berapa karung dari tiap deret, tempel di papan bazar dengan nama pencatatnya.',
                'Kalau angkanya tidak turun, kalian yang pertama mengaku di rapat warga.'
              ],
              reaction: [
                'Jadi kami punya angka sendiri, bukan cuma omongan orang.',
                'Bagus. Besok aku bawa buku catatan ke bazar.'
              ]
            },
            {
              quality: 'okay',
              text: 'Catat saja tiap sore, Bang. Biar kelihatan hasilnya.',
              trust: 12,
              care: 12,
              reply: [
                'Catat saja tiap sore, Bang. Biar kelihatan hasilnya.'
              ],
              reaction: [
                'Catatan itu perlu, tapi siapa yang mengeceknya?',
                'Kalau tidak ada yang lihat, sama saja.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau gagal, ya sudah. Namanya juga percobaan.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau gagal, ya sudah. Namanya juga percobaan.'
              ],
              reaction: [
                'Bagi kamu ini percobaan. Bagi kami ini nama karang taruna.',
                'Kalau begitu aku tidak bisa bawa ini ke teman-teman.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Satu drum per deret, jadwalnya kami tempel sendiri.' },
        { who: 'opponent', text: 'Dan buku catatan karung itu, aku yang pegang. Tiap sore aku isi.' },
        { who: 'gala', text: 'Saya bantu hitung, Bang. Kalau angkanya tidak turun, saya yang bicara di rapat warga.' }
      ],
      fail: 'Tatang butuh pembagian kerja yang jelas dan untung yang bisa dilihat warga, bukan teguran. Tanpa menunjukkan nilai jual plastik terpisah, satu drum bersama per deret, contoh satu lapak, peran panitia, dan catatan karung yang bisa diperiksa, ia tetap merasa karang taruna hanya disuruh menanggung pekerjaan orang lain.'
    },

    /* ------------------------------------------------------- Mamak Mamak */
    mamak: {
      name: 'Mamak Mamak',
      type: 'Humanis',
      job: 'Warga',
      portrait: 'assets/images/debat-mamak.png',
      quote: 'Sejak pakai daun, pembeli bilang kue Mamak kurang rapi. Tapi plastiknya bikin sungai makin bau.',
      threshold: 45,
      // Menyambung dialog Mamak Mamak: ia baru saja menantang Kevin memilih
      // antara plastik yang rapi dan daun yang ramah sungai.
      opening: [
        'Jadi bagaimana, Nak? Mamak sudah coba daun, dan pembeli bilang kue Mamak kurang rapi.',
        'Mamak tidak mau balik ke plastik, tapi Mamak juga tidak mau dagangan ini sepi.'
      ],
      rounds: [
        {
          statement: [
            'Kue Mamak ini kecil-kecil. Sehari bisa habis seratus bungkus plastik, belum termasuk kue basah yang lain.',
            'Kalau pakai daun, katanya kurang rapi dan tidak tahan lama.',
            'Jadi Mamak harus pilih yang mana?'
          ],
          press: {
            text: 'Apakah membungkus dengan daun benar-benar merugikan?',
            hint: 'Jangan memaksa daun untuk semua kue. Bandingkan jenis kue: daun untuk yang dimakan hari itu, plastik hanya untuk pesanan yang dibawa jauh.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Tidak harus pilih satu, Mak. Kue basah yang dimakan hari itu bisa pakai daun dan kertas minyak, karena rasanya justru lebih segar. Plastik hanya untuk pesanan yang dibawa pulang jauh. Seratus bungkus sehari itu berkurang jadi sepuluh, dan pembeli tidak merasa kue Mamak berubah.',
              trust: 22,
              care: 24,
              reply: [
                'Tidak harus pilih satu, Mak. Kue basah yang dimakan hari itu pakai daun dan kertas minyak.',
                'Plastik hanya untuk pesanan yang dibawa jauh. Seratus bungkus sehari bisa jadi sepuluh.'
              ],
              reaction: [
                'Jadi bukan semua kue harus pakai daun.',
                'Itu masuk di akal Mamak. Kue basah memang lebih enak dimakan pagi.'
              ]
            },
            {
              quality: 'okay',
              text: 'Pakai daun untuk kue yang paling laku saja dulu, Mak.',
              trust: 12,
              care: 10,
              reply: [
                'Pakai daun untuk kue yang paling laku saja dulu, Mak.'
              ],
              reaction: [
                'Itu bisa dicoba, tapi pembeli masih akan bilang kurang rapi.',
                'Belum ada yang menjelaskan soal itu ke Mamak.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Mamak mau selamat, ya jangan pakai plastik sama sekali.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Mamak mau selamat, ya jangan pakai plastik sama sekali.'
              ],
              reaction: [
                'Jangan sama sekali, katamu. Mamak ini dagang, bukan ikut lomba.',
                'Kalau kue Mamak tidak laku, siapa yang kasih Mamak makan?'
              ]
            }
          ]
        },
        {
          statement: [
            'Lapak sebelah tetap pakai plastik, dan bungkusnya kelihatan lebih rapi.',
            'Pembeli membandingkan. Kalau kue Mamak kelihatan beda, mereka pindah ke sana.',
            'Bagaimana Mamak bersaing tanpa balik ke plastik?'
          ],
          press: {
            text: 'Bagaimana bersaing tanpa kembali ke plastik?',
            hint: 'Jangan bertarung di harga. Tunjukkan nilai lain: bungkus daun yang bersih dan ditulis nama lapak, plus papan kecil yang menjelaskan alasannya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Jangan melawan di harga, Mak. Bungkus daunnya dibuat rapi, dilipat sama besar, dan ditulis nama lapak Mamak di atasnya. Tambah papan kecil: "bungkus daun, sungai kami". Pembeli datang karena beda, bukan karena murah, dan itu tidak bisa ditiru lapak sebelah tanpa ikut berubah.',
              trust: 22,
              care: 24,
              reply: [
                'Jangan melawan di harga. Bungkus daunnya dibuat rapi, dilipat sama besar, dan ditulis nama lapak Mamak.',
                'Tambah papan kecil: bungkus daun, sungai kami. Pembeli datang karena beda, bukan karena murah.'
              ],
              reaction: [
                'Ditulis nama lapak... itu bikin orang ingat Mamak, bukan cuma kuenya.',
                'Papan kecil itu boleh juga. Banyak yang tanya kenapa pakai daun.'
              ]
            },
            {
              quality: 'okay',
              text: 'Bungkusnya dirapikan saja, Mak. Biar tidak kelihatan lebih jelek dari plastik.',
              trust: 12,
              care: 12,
              reply: [
                'Bungkusnya dirapikan saja, Mak. Biar tidak kelihatan lebih jelek dari plastik.'
              ],
              reaction: [
                'Merapikan itu perlu, tapi pembeli tetap tidak tahu alasannya.',
                'Mereka cuma lihat daun, bukan sungai.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau pembeli pindah, biarkan saja. Yang penting Mamak benar.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau pembeli pindah, biarkan saja. Yang penting Mamak benar.'
              ],
              reaction: [
                'Benar itu tidak bisa dipakai beli beras, Nak.',
                'Kalau begini, Mamak yang rugi, bukan lapak sebelah.'
              ]
            }
          ]
        },
        {
          statement: [
            'Tapi ada yang lebih berat dari itu.',
            'Daunnya harus dicari tiap pagi, dan kertas minyak sekarang makin mahal.',
            'Kalau biaya bungkus naik, Mamak yang rugi sendiri.'
          ],
          press: {
            text: 'Bagaimana menekan biaya bungkus daun?',
            hint: 'Jangan beli per lembar. Ambil daun dari pelepah pisang sisa warga, dan beli kertas minyak bersama beberapa lapak kue sederet.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Daunnya jangan dibeli, Mak. Pelepah pisang sisa warga di belakang bazar itu dibuang percuma, tinggal diambil pagi. Kertas minyak dibeli patungan dengan tiga lapak kue sederet. Per bungkus jadi lebih murah dari plastik, dan kalau ada yang menawar, itu bisa Mamak tunjukkan.',
              trust: 22,
              care: 24,
              reply: [
                'Daunnya jangan dibeli. Pelepah pisang sisa warga di belakang bazar bisa diambil pagi.',
                'Kertas minyak dibeli patungan dengan tiga lapak sederet. Per bungkus jadi lebih murah dari plastik.'
              ],
              reaction: [
                'Pelepah pisang itu memang cuma dibuang.',
                'Patungan bertiga... kalau begitu tidak terlalu berat untuk Mamak.'
              ]
            },
            {
              quality: 'okay',
              text: 'Cari daun yang gratis saja, Mak. Kertas minyaknya pakai yang murah.',
              trust: 12,
              care: 10,
              reply: [
                'Cari daun yang gratis saja, Mak. Kertas minyaknya pakai yang murah.'
              ],
              reaction: [
                'Yang murah itu tipis, kuenya jadi tembus.',
                'Mamak sudah pernah coba, hasilnya malah malu.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau memang mahal, naikkan saja harga kuenya, Mak.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau memang mahal, naikkan saja harga kuenya, Mak.'
              ],
              reaction: [
                'Naikkan harga, lalu pembeli pindah ke lapak sebelah yang lebih murah.',
                'Kamu ini bicara tanpa memikirkan dagang kecil.'
              ]
            }
          ]
        },
        {
          statement: [
            'Anak Mamak bilang semua ini percuma.',
            'Katanya Mamak sudah pernah gagal waktu coba bungkus kertas dulu, dan kuenya tembus.',
            'Kenapa Mamak harus mencoba lagi?'
          ],
          press: {
            text: 'Kenapa usaha sekecil ini tetap berarti?',
            hint: 'Jangan membesar-besarkan. Akui percobaan pertama gagal karena kertasnya tipis, lalu tunjukkan perubahan kecil yang sudah benar dan angkanya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Percobaan pertama gagal karena kertas minyaknya cuma satu lapis, Mak, bukan karena daunnya salah. Sekarang dua lapis ditambah daun, kuenya tidak tembus lagi. Seratus bungkus sehari berarti seratus plastik tidak masuk sungai. Bagi orang lain itu angka kecil, tapi sungai Mamak juga dibersihkan sedikit demi sedikit.',
              trust: 22,
              care: 26,
              reply: [
                'Percobaan pertama gagal karena kertasnya cuma satu lapis, bukan karena daunnya salah.',
                'Sekarang dua lapis ditambah daun. Seratus bungkus sehari berarti seratus plastik tidak masuk sungai.'
              ],
              reaction: [
                'Jadi bukan daunnya yang salah waktu itu.',
                'Anak Mamak memang cuma lihat Mamak gagal sekali. Dia tidak lihat yang sekarang.'
              ]
            },
            {
              quality: 'okay',
              text: 'Sekali gagal bukan berarti harus berhenti, Mak.',
              trust: 12,
              care: 10,
              reply: [
                'Sekali gagal bukan berarti harus berhenti, Mak.'
              ],
              reaction: [
                'Itu kata orang muda. Mamak sudah pernah merasakan ruginya.',
                'Belum ada yang menjelaskan kenapa kali ini beda.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau anak Mamak bilang begitu, mungkin memang tidak usah diteruskan.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau anak Mamak bilang begitu, mungkin memang tidak usah diteruskan.'
              ],
              reaction: [
                'Mamak yang mau mencoba, kamu yang menyuruh berhenti.',
                'Kalau begitu Mamak kembali pakai plastik saja, biar semua senang.'
              ]
            }
          ]
        },
        {
          statement: [
            'Satu lagi, Nak.',
            'Waktu festival ramai, pembeli datang berderet. Mamak kewalahan membungkus satu-satu.',
            'Kalau Mamak balik ke plastik saat ramai, boleh tidak?'
          ],
          press: {
            text: 'Bagaimana tetap konsisten ketika pembeli ramai?',
            hint: 'Siapkan sebelum ramai: bungkus daun dilipat pagi hari, satu orang khusus membungkus, dan pesanan banyak pakai wadah besar, bukan bungkus satuan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Siapkan sebelum ramai, Mak. Bungkus daun dilipat pagi hari sebelum bazar buka, satu orang khusus membungkus saat pembeli berderet, dan pesanan banyak pakai bakul atau kotak karton, bukan bungkus satuan. Kalau semuanya disiapkan, tidak ada alasan balik ke plastik waktu ramai.',
              trust: 24,
              care: 24,
              reply: [
                'Siapkan sebelum ramai. Bungkus daun dilipat pagi, satu orang khusus membungkus saat pembeli berderet.',
                'Pesanan banyak pakai bakul atau karton, bukan bungkus satuan.'
              ],
              reaction: [
                'Dilipat pagi hari... itu bisa Mamak kerjakan sambil menunggu kue matang.',
                'Dan satu orang khusus waktu ramai. Mamak punya keponakan yang bisa bantu.'
              ]
            },
            {
              quality: 'okay',
              text: 'Siapkan bungkusnya lebih banyak sebelum ramai, Mak.',
              trust: 12,
              care: 12,
              reply: [
                'Siapkan bungkusnya lebih banyak sebelum ramai, Mak.'
              ],
              reaction: [
                'Itu menolong, tapi kalau pembeli sepuluh orang sekaligus, tetap kewalahan.',
                'Belum cukup.'
              ]
            },
            {
              quality: 'weak',
              text: 'Saat ramai, pakai plastik saja. Nanti kalau sepi kembali ke daun.',
              trust: -10,
              care: 0,
              reply: [
                'Saat ramai, pakai plastik saja. Nanti kalau sepi kembali ke daun.'
              ],
              reaction: [
                'Ramai itu justru saat paling banyak sampahnya, Nak.',
                'Kalau begitu daunnya cuma untuk hari sepi. Percuma.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Bungkus daun Mamak dilipat pagi, dan ditulis nama lapak.' },
        { who: 'opponent', text: 'Kertas minyak Mamak patungan dengan dua lapak sebelah. Per bungkus lebih murah daripada plastik.' },
        { who: 'gala', text: 'Kalau festival ramai, saya bantu bungkus, Mak.' }
      ],
      fail: 'Mamak Mamak butuh jalan tengah yang menjaga dagangannya, bukan pilihan antara plastik atau rugi. Tanpa menunjukkan pembagian jenis kue, cara bersaing tanpa harga, sumber daun dan patungan kertas minyak, alasan percobaan pertama gagal, serta persiapan saat ramai, ia tetap merasa bungkus daun hanya memperkecil keuntungannya.'
    },

    /* ------------------------------------------------------------ Ilham */
    ilham: {
      name: 'Ilham',
      type: 'Konservator',
      job: 'Panitia Festival',
      portrait: 'assets/images/debat-ilham.png',
      quote: 'Gelas kembalian lebih baik untuk sungai, tapi panitia lain bilang pengunjung tidak mau menunggu.',
      threshold: 45,
      // Menyambung dialog Ilham: ia baru saja menantang Kevin menunjukkan cara
      // yang tidak menyusahkan panitia lain, dan bertanya apa yang paling
      // penting untuk festival.
      opening: [
        'Baik, aku dengar. Tapi panitia lain sudah bilang cara ini bikin ribet.',
        'Jelaskan apa yang paling penting buat festival ini, supaya aku bisa bawa ke rapat besok.'
      ],
      rounds: [
        {
          statement: [
            'Gelas plastik sekali pakai itu praktis: ambil, minum, buang.',
            'Gelas kembalian harus dicuci, dan mencuci butuh air, sabun, dan orang.',
            'Mana yang sebenarnya lebih murah buat panitia?'
          ],
          press: {
            text: 'Apa biaya sebenarnya dari gelas sekali pakai?',
            hint: 'Jangan hanya bilang plastik buruk. Hitung: ribuan gelas dibeli tiap malam, lalu dibuang, dan lapangannya tetap dibersihkan panitia.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Gelas sekali pakai dibeli baru tiap malam, Bang. Tiga ribu gelas kali tujuh malam, ditambah upah orang yang membersihkan lapangan dan biaya angkut sampahnya. Gelas kembalian dibeli sekali, dicuci dua orang, airnya dari sumur bazar. Untuk seminggu festival, totalnya lebih murah, bukan lebih mahal.',
              trust: 22,
              care: 24,
              reply: [
                'Gelas sekali pakai dibeli baru tiap malam, tiga ribu kali tujuh malam, ditambah upah bersihkan lapangan dan angkut sampah.',
                'Gelas kembalian dibeli sekali, dicuci dua orang, airnya dari sumur bazar. Seminggu lebih murah.'
              ],
              reaction: [
                'Aku belum pernah menghitung upah bersihkan lapangan.',
                'Kalau totalnya lebih murah, panitia lain susah menolak.'
              ]
            },
            {
              quality: 'okay',
              text: 'Gelas kembalian cuma dibeli sekali, Bang. Pasti lebih hemat.',
              trust: 12,
              care: 10,
              reply: [
                'Gelas kembalian cuma dibeli sekali, Bang. Pasti lebih hemat.'
              ],
              reaction: [
                'Hemat di pembelian, tapi mereka akan tanya biaya mencucinya.',
                'Belum ada angkanya.'
              ]
            },
            {
              quality: 'weak',
              text: 'Yang penting sampahnya berkurang, soal biaya urusan nanti.',
              trust: -8,
              care: 0,
              reply: [
                'Yang penting sampahnya berkurang, soal biaya urusan nanti.'
              ],
              reaction: [
                'Panitia lain tidak akan mendengar soal sampah. Mereka cuma dengar biaya.',
                'Kalau begitu caraku bawa ke rapat cuma bikin aku ditertawakan.'
              ]
            }
          ]
        },
        {
          statement: [
            'Pengunjung tidak mau menunggu gelasnya dicuci.',
            'Kalau antreannya panjang, mereka pindah ke warung lain yang tetap pakai plastik.',
            'Bagaimana mengatasi antrean itu?'
          ],
          press: {
            text: 'Bagaimana menghindari antrean gelas?',
            hint: 'Jangan bergantung pada satu tempat cuci. Tambah titik kembalian dan sediakan gelas cadangan bersih supaya pengunjung bisa tukar langsung.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Jangan bergantung pada satu tempat cuci, Bang. Taruh tiga titik kembalian: pintu masuk, tengah lapangan, dan dekat panggung. Sediakan dua ribu gelas cadangan yang sudah bersih, jadi pengunjung tinggal tukar tanpa menunggu dicuci. Warung lain juga boleh ikut sistem yang sama, tidak dipungut biaya.',
              trust: 22,
              care: 24,
              reply: [
                'Tiga titik kembalian: pintu masuk, tengah lapangan, dan dekat panggung.',
                'Dua ribu gelas cadangan bersih, jadi pengunjung tinggal tukar tanpa menunggu dicuci.'
              ],
              reaction: [
                'Tiga titik... antreannya jadi pecah.',
                'Dan warung lain boleh ikut. Itu yang bikin mereka tidak menolak.'
              ]
            },
            {
              quality: 'okay',
              text: 'Tambah satu tempat cuci lagi saja, Bang. Biar antreannya tidak menumpuk di satu titik.',
              trust: 12,
              care: 12,
              reply: [
                'Tambah satu tempat cuci lagi saja, Bang. Biar antreannya tidak menumpuk di satu titik.'
              ],
              reaction: [
                'Dua tempat lebih baik dari satu, tapi pengunjung tetap menunggu.',
                'Belum cukup cepat.'
              ]
            },
            {
              quality: 'weak',
              text: 'Suruh saja pengunjung membawa gelas sendiri dari rumah.',
              trust: -8,
              care: 0,
              reply: [
                'Suruh saja pengunjung membawa gelas sendiri dari rumah.'
              ],
              reaction: [
                'Pengunjung festival datang untuk bersenang-senang, bukan bawa bekal gelas.',
                'Kalau begitu mereka tidak datang, dan festivalnya sepi.'
              ]
            }
          ]
        },
        {
          statement: [
            'Panitia lain bilang ini di luar tugas kami.',
            'Kata mereka, kami cuma mengurus panggung dan pengisi acara. Kebersihan itu tugas petugas.',
            'Apa batas tugas panitia soal sampah?'
          ],
          press: {
            text: 'Apa batas tugas panitia soal sampah?',
            hint: 'Akui kebersihan lapangan bukan tugas panitia. Tapi sampah di lapangan muncul karena keputusan panitia soal wadah yang dipakai.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Betul, Bang, menyapu lapangan bukan tugas panitia. Tapi gelas yang tertinggal di lapangan itu lahir dari keputusan panitia soal wadah yang dipakai. Kalau keputusannya diganti, pekerjaan menyapu juga berkurang. Panitia tidak perlu memungut sampah, cukup memilih gelas yang tidak ditinggalkan.',
              trust: 22,
              care: 24,
              reply: [
                'Betul, menyapu lapangan bukan tugas panitia.',
                'Tapi gelas yang tertinggal lahir dari keputusan panitia soal wadah. Kalau wadahnya diganti, sampahnya berkurang.'
              ],
              reaction: [
                'Jadi ini keputusan kami juga, bukan cuma petugas.',
                'Itu alasan yang bisa aku pakai di rapat tanpa menyinggung siapa-siapa.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya panitia ikut menyediakan tempat sampah, Bang.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya panitia ikut menyediakan tempat sampah, Bang.'
              ],
              reaction: [
                'Tempat sampah itu masih mungkin, tapi bukan inti masalahnya.',
                'Gelasnya tetap dibeli dan dibuang.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau panitia tidak mau ikut, ya festivalnya yang kotor.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau panitia tidak mau ikut, ya festivalnya yang kotor.'
              ],
              reaction: [
                'Menyalahkan festival, padahal kita sendiri yang mengurusnya.',
                'Kalau begitu tidak ada yang mau dengar aku di rapat.'
              ]
            }
          ]
        },
        {
          statement: [
            'Satu hal lagi yang pasti ditanya panitia lain.',
            'Kalau gelas kembalian hilang, kami yang harus ganti. Pengunjung membawanya pulang, atau gelasnya pecah.',
            'Siapa yang menanggung itu?'
          ],
          press: {
            text: 'Bagaimana menanggung gelas yang hilang?',
            hint: 'Jangan menuduh pengunjung. Pakai uang jaminan kecil yang dikembalikan saat gelas balik, dan catat gelas hilang sebagai biaya biasa yang masih di bawah biaya gelas plastik.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Jangan tanggung semuanya sendiri, Bang. Pakai uang jaminan dua ribu yang dikembalikan saat gelasnya balik. Gelas yang pecah atau hilang dicatat sebagai biaya biasa, kira-kira sepuluh persen dari total. Angka itu masih di bawah biaya gelas plastik tiap malam, jadi tidak perlu menuduh siapa pun.',
              trust: 22,
              care: 24,
              reply: [
                'Pakai uang jaminan dua ribu yang dikembalikan saat gelasnya balik.',
                'Gelas yang hilang dicatat sebagai biaya, sekitar sepuluh persen. Masih di bawah biaya plastik tiap malam.'
              ],
              reaction: [
                'Jaminan dua ribu itu tidak membuat orang marah.',
                'Dan angkanya kecil. Itu bisa aku tulis di rapat.'
              ]
            },
            {
              quality: 'okay',
              text: 'Catat saja gelas yang hilang, Bang. Jangan sampai bikin panitia rugi.',
              trust: 12,
              care: 10,
              reply: [
                'Catat saja gelas yang hilang, Bang. Jangan sampai bikin panitia rugi.'
              ],
              reaction: [
                'Mencatat itu wajib, tapi tetap ada uang yang hilang.',
                'Panitia lain akan tanya siapa yang menutupnya.'
              ]
            },
            {
              quality: 'weak',
              text: 'Suruh pengunjung bayar denda kalau gelasnya tidak kembali.',
              trust: -10,
              care: 0,
              reply: [
                'Suruh pengunjung bayar denda kalau gelasnya tidak kembali.'
              ],
              reaction: [
                'Denda besar bikin pengunjung marah. Denda kecil tidak menutup biayanya.',
                'Kalau begitu caranya, festivalnya yang kena.'
              ]
            }
          ]
        },
        {
          statement: [
            'Baik, misalnya aku setuju.',
            'Tapi semua ini harus disetujui panitia lain besok pagi. Kalau mereka menolak, aku yang jadi bahan tertawaan.',
            'Apa yang bisa aku bawa ke rapat?'
          ],
          press: {
            text: 'Apa bukti yang bisa dibawa ke rapat panitia?',
            hint: 'Jangan bawa janji. Bawa hitungan biaya seminggu dan hasil uji satu malam di satu titik.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Jangan bawa janji, Bang. Bawa hitungan biaya seminggu: gelas plastik dibanding gelas kembalian, termasuk cuci dan angkut. Lalu bawa hasil uji satu malam di satu titik: berapa gelas hilang, berapa panjang antreannya, berapa karung sampah dari lapangan. Kalau angkanya lebih baik, panitia lain sendiri yang minta titik kedua.',
              trust: 24,
              care: 26,
              reply: [
                'Bawa hitungan biaya seminggu, termasuk cuci dan angkut, lalu hasil uji satu malam di satu titik.',
                'Berapa gelas hilang, berapa panjang antrean, berapa karung sampah dari lapangan.'
              ],
              reaction: [
                'Uji satu malam itu bisa aku lakukan besok.',
                'Kalau angkanya bagus, mereka sendiri yang minta titik kedua. Itu betul.'
              ]
            },
            {
              quality: 'okay',
              text: 'Bawa hitungan biayanya saja dulu, Bang. Ujinya nanti.',
              trust: 12,
              care: 12,
              reply: [
                'Bawa hitungan biayanya saja dulu, Bang. Ujinya nanti.'
              ],
              reaction: [
                'Hitungan saja masih bisa dibantah karena belum dicoba.',
                'Mereka akan bilang itu cuma kertas.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau panitia lain menolak, ya sudah. Kamu sudah berusaha.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau panitia lain menolak, ya sudah. Kamu sudah berusaha.'
              ],
              reaction: [
                'Berusaha tanpa hasil, dan aku yang kena tertawanya.',
                'Kalau begitu aku tidak bawa apa-apa ke rapat.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Aku bawa hitungan seminggu dan hasil uji satu malam ke rapat besok.' },
        { who: 'opponent', text: 'Tiga titik kembalian, dua ribu gelas cadangan. Kalau angkanya bagus, panitia lain ikut.' },
        { who: 'gala', text: 'Saya bantu hitung sampahnya, Bang. Malam pertama saya ikut jaga titik kembalian.' }
      ],
      fail: 'Ilham butuh angka dan bukti yang bisa ia bawa ke rapat, bukan keyakinan bahwa gelas kembalian lebih baik. Tanpa hitungan biaya seminggu, cara memecah antrean, batas tugas panitia, penanganan gelas hilang, dan hasil uji satu malam, ia tetap kalah suara di antara panitia yang menilai segala sesuatunya dari kepraktisan.'
    }
  };
})();
