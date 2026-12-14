/* ==========================================================================
   GALAGAK — ISI DEBAT
   Satu skenario per lawan. Struktur:
   { name, type, job, portrait, quote, opening, rounds, win, fail, threshold }
   Setiap ronde punya statement, press, dan tiga pilihan:
   strong (terbaik), okay (netral), weak (menambah tekanan).
   ========================================================================== */
(function () {
  'use strict';

  window.GALAGAK_DEBATE_DATA = {
    /* ---------------------------------------------------------------- TUTORIAL */
    tutorial: {
      name: 'Hussain Alkar',
      type: 'Cendekia',
      job: 'Dosen',
      portrait: 'Hussain Alkar2.webp',
      quote: 'Kamu pikir semua tanggung jawab ada di tangan kamu? Sini coba yakinkan saya.',
      threshold: 45,
      opening: [
        '...',
        'Kamu naif banget, ya? Kamu pikir semua tanggung jawab ada di tangan kamu?',
        'Yaudah sini kamu coba yakinin saya, biar kamu tau gimana susahnya mengonfrontasi orang-orang!',
        { who: 'gala', text: '(Ini baru latihan. Aku harus tenang, dengar dulu, lalu tawarkan langkah yang masuk akal.)' }
      ],
      rounds: [
        {
          statement: [
            'Saya sibuk mengajar dan meneliti. Tidak ada waktu memikirkan sampah rumah tangga.',
            'Lagi pula, satu orang memilah sampah tidak akan mengubah apa pun.'
          ],
          press: {
            text: 'Menurut Pak Hussain, apa yang membuat satu kebiasaan terasa sia-sia?',
            hint: 'Akui kesibukannya, lalu kecilkan langkahnya sampai terasa mungkin. Jangan menuntut kesempurnaan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru karena sibuk, langkahnya harus kecil. Pisahkan botol dan sisa makanan saja, kurang dari satu menit. Kalau seribu orang melakukannya, itu bukan lagi satu orang.',
              trust: 22,
              care: 24,
              reply: [
                'Saya mengerti, waktu Bapak terbatas.',
                'Justru karena itu, jangan mulai dari banyak kebiasaan. Cukup pisahkan botol dan sisa makanan. Kurang dari satu menit.',
                'Kalau seribu orang melakukannya, itu bukan lagi satu orang.'
              ],
              reaction: [
                'Hm. Kamu tidak meminta saya jadi aktivis.',
                'Tapi saya belum melihat bukti bahwa orang lain mau ikut.'
              ]
            },
            {
              quality: 'okay',
              text: 'Tidak perlu langsung sempurna, Pak. Satu kebiasaan kecil dulu juga sudah berarti.',
              trust: 10,
              care: 10,
              reply: [
                'Tidak perlu langsung sempurna, Pak.',
                'Satu kebiasaan kecil dulu juga sudah berarti.'
              ],
              reaction: [
                'Aman. Tapi belum cukup untuk membuat saya yakin.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak tidak peduli, ya sudah. Saya cari orang lain saja.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bapak tidak peduli, ya sudah.',
                'Saya cari orang lain saja.'
              ],
              reaction: [
                'Justru itu masalahnya. Kamu menyerah sebelum mendengar.'
              ]
            }
          ]
        },
        {
          statement: [
            'Dan kenapa saya harus mulai dari rumah? Kampanye iklim itu urusan lembaga, bukan dosen seperti saya.',
            'Kamu terlalu percaya bahwa perubahan kecil berarti.'
          ],
          press: {
            text: 'Apa yang membuat Pak Hussain ragu bahwa perubahan kecil berarti?',
            hint: 'Hubungkan kebiasaan pribadi dengan kredibilitas di depan mahasiswa. Contoh kecil bisa menular.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru karena Bapak dosen, contoh kecil itu punya bobot. Mahasiswa lebih percaya pada kebiasaan yang mereka lihat daripada poster di dinding.',
              trust: 24,
              care: 26,
              reply: [
                'Justru karena Bapak dosen, contoh kecil itu punya bobot.',
                'Mahasiswa lebih percaya pada kebiasaan yang mereka lihat daripada poster di dinding.',
                'Satu tempat sampah terpisah di ruang Bapak bisa jadi bahan kuliah yang hidup.'
              ],
              reaction: [
                'Hm. Itu argumen yang tidak saya duga.',
                'Baiklah. Saya akui, cara kamu menyampaikan cukup masuk akal.'
              ]
            },
            {
              quality: 'okay',
              text: 'Perubahan besar memang butuh lembaga, tapi kebiasaan kecil bisa mulai dari mana saja.',
              trust: 12,
              care: 10,
              reply: [
                'Perubahan besar memang butuh lembaga.',
                'Tapi kebiasaan kecil bisa mulai dari mana saja, termasuk dari rumah Bapak.'
              ],
              reaction: [
                'Masuk akal. Tapi masih terlalu umum.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau semua orang berpikir seperti Bapak, tidak akan pernah ada perubahan.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau semua orang berpikir seperti Bapak, tidak akan pernah ada perubahan.'
              ],
              reaction: [
                'Menuduh saya bagian dari masalah bukan cara membuat saya mendengar.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Hmm. Kamu tidak buru-buru menyalahkan saya.' },
        { who: 'opponent', text: 'Itu jarang terjadi.' },
        { who: 'opponent', text: 'Baiklah. Saya akui, cara kamu menyampaikan cukup masuk akal.' }
      ],
      fail: 'Dengar dulu keberatannya, lalu tawarkan satu langkah kecil yang nyata. Jangan menuntut perubahan besar sekaligus.'
    },

    /* --------------------------------------------------------------- 1. JEFFRI NIRDAYA */
    1: {
      name: 'Jeffri Nirdaya',
      type: 'Konservator',
      job: 'Pekerja Unit Distribusi Energi',
      portrait: 'Jeffri Nirdaya2.webp',
      quote: 'Mau hemat atau tidak, orang tetap minta AC dan tetap buang sampah.',
      threshold: 70,
      opening: [
        'Saya baru pulang kerja. Badan saya panas, kepala saya panas.',
        'Kamu mau bicara soal sampah? Sampah itu bukan urusan saya.'
      ],
      rounds: [
        {
          statement: [
            'Saya kerja di unit distribusi energi. Setiap hari saya mengatur pasokan listrik.',
            'Mau hemat atau tidak, orang tetap minta AC dan tetap buang sampah.',
            'Jadi jangan ceramahi saya soal lingkungan.'
          ],
          press: {
            text: 'Apa bagian kerja Bapak yang paling membuat frustrasi?',
            hint: 'Akui bebannya, lalu hubungkan penghematan energi dengan pengurangan sampah. Jangan menuduh.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru karena Bapak yang paling tahu berapa banyak energi terbuang, pengalaman Bapak bisa jadi bukti: memilah sampah dan mematikan alat yang tidak perlu itu mengurangi beban distribusi.',
              trust: 22,
              care: 24,
              reply: [
                'Saya tidak mau menyalahkan Bapak. Justru saya butuh pengalaman Bapak.',
                'Kalau sampah dipilah, energi yang dipakai untuk mengangkut dan mengolahnya lebih sedikit. Kalau alat yang tidak perlu dimatikan, beban distribusi juga turun.'
              ],
              reaction: [
                'Hah... Kamu tidak sekadar menyalahkan saya. Itu jarang terjadi.',
                'Tapi saya masih belum melihat apa yang bisa saya lakukan.'
              ]
            },
            {
              quality: 'okay',
              text: 'Saya mengerti, kerja Bapak berat. Tapi mungkin ada kebiasaan kecil yang bisa mengurangi beban itu.',
              trust: 12,
              care: 10,
              reply: [
                'Saya mengerti, kerja Bapak berat.',
                'Mungkin ada kebiasaan kecil di kantor yang bisa mengurangi beban itu.'
              ],
              reaction: [
                'Hmm. Mungkin. Tapi saya sudah terlalu capek untuk memikirkan itu.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak yang kerja di energi, seharusnya Bapak yang lebih peduli.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau Bapak bekerja di bidang energi, seharusnya Bapak yang paling peduli.'
              ],
              reaction: [
                'Kamu tidak tahu apa yang saya lalui. Jangan menilai pekerjaan saya dari luar.'
              ]
            }
          ]
        },
        {
          statement: [
            'Sampah itu bukan urusan kantor saya. Sudah ada petugas kebersihan.',
            'Saya tidak punya waktu memilah.'
          ],
          press: {
            text: 'Kalau kantor Bapak bisa mengurangi sampah, apa yang paling mudah dilakukan?',
            hint: 'Tawarkan perubahan kecil di kantor, bukan beban baru. Kaitkan dengan penghematan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bukan menambah kerja, tapi mengurangi kerja di tempat lain. Sampah yang tidak dipilah membuat TPA dan pengangkut kewalahan. Di kantor, pisahkan kertas dan plastik, matikan AC ruang rapat yang kosong.',
              trust: 24,
              care: 26,
              reply: [
                'Saya tidak minta Bapak menambah pekerjaan.',
                'Sampah yang tidak dipilah justru membuat kerja di tempat lain menumpuk. Di kantor, pisahkan kertas dan plastik. Matikan AC ruang rapat yang kosong.'
              ],
              reaction: [
                'Itu... tidak terlalu sulit.',
                'Tapi apakah benar itu akan berpengaruh?'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya di ruang kerja Bapak, coba pisahkan kertas dan plastik.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya di ruang kerja Bapak, coba pisahkan kertas dan plastik.'
              ],
              reaction: [
                'Hmm. Satu langkah kecil. Saya bisa coba.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau bukan urusan Bapak, lalu siapa yang harus mulai?',
              trust: -6,
              care: 0,
              reply: [
                'Kalau bukan urusan Bapak, lalu siapa yang harus mulai?'
              ],
              reaction: [
                'Jangan balik bertanya seolah saya yang paling salah di sini.'
              ]
            }
          ]
        },
        {
          statement: [
            'Kamu muda dan idealis. Saya butuh bukti bahwa ini tidak sia-sia.',
            'Apa yang bisa saya lakukan?'
          ],
          press: {
            text: 'Apa bukti yang paling meyakinkan bagi Bapak?',
            hint: 'Beri komitmen kecil yang bisa langsung dilakukan dan diukur minggu ini.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Mulai dari satu kebiasaan di kantor: pisahkan kertas dan plastik, matikan AC ruang rapat kosong. Kalau Bapak yang mulai, bawahan akan ikut. Itu bukti yang bisa dilihat minggu ini.',
              trust: 26,
              care: 28,
              reply: [
                'Jangan mulai dari hal besar, Pak.',
                'Satu kebiasaan saja: pisahkan kertas dan plastik, matikan AC ruang rapat kosong. Kalau Bapak yang mulai, bawahan akan ikut. Minggu depan kita lihat hasilnya.'
              ],
              reaction: [
                'Hah... Akhirnya ada yang ngerti.',
                'Bukan karena kamu menyuruh. Tapi karena kamu membuat saya melihat beban itu dari sisi lain.'
              ]
            },
            {
              quality: 'okay',
              text: 'Coba satu minggu dulu, Pak. Kalau tidak ada hasil, kita evaluasi.',
              trust: 12,
              care: 10,
              reply: [
                'Coba satu minggu dulu, Pak. Kalau tidak ada hasil, kita evaluasi.'
              ],
              reaction: [
                'Satu minggu. Saya bisa mencoba itu.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak tidak percaya, ya sudah.',
              trust: -10,
              care: 0,
              reply: [
                'Kalau Bapak tidak percaya, ya sudah.'
              ],
              reaction: [
                'Lihat? Baru juga mulai, kamu sudah menyerah.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Hah... Akhirnya ada yang ngerti sama yang saya rasain.' },
        { who: 'opponent', text: 'Saya akan coba di kantor. Bukan karena kamu menyuruh, tapi karena kamu membuat saya melihat beban itu dari sisi lain.' },
        { who: 'opponent', text: 'Mungkin sampah kecil di meja saya bukan hal besar. Tapi kalau semua meja begitu, jadi gunung.' },
        { who: 'gala', text: 'Satu meja dulu, Pak. Lalu meja-meja lain.' }
      ],
      fail: 'Jeffri butuh pengakuan atas bebannya, lalu satu langkah kecil yang bisa ia ukur sendiri.'
    },

    /* --------------------------------------------------------------- 2. GALIH ARSAKA */
    2: {
      name: 'Galih Arsaka',
      type: 'Cendekia',
      job: 'Pemilik Usaha Fotokopi',
      portrait: 'Kanti-02.webp',
      quote: 'Kertas, tinta, listrik, semua biaya. Sampah kertas itu sisa usaha, bukan masalah besar.',
      threshold: 55,
      opening: [
        'Yo, Kevin. Panas banget ya hari ini.',
        'Toko saya memang kecil, tapi sampahnya juga lumayan. Mau ngobrol apa?'
      ],
      rounds: [
        {
          statement: [
            'Fotokopi itu usaha saya. Kertas, tinta, listrik, semua biaya.',
            'Pelanggan minta cepat, jadi ya saya cetak sebisanya.',
            'Sampah kertas? Itu sisa usaha, bukan masalah besar.'
          ],
          press: {
            text: 'Bagian mana yang paling membebani biaya toko?',
            hint: 'Hubungkan hemat kertas dengan hemat biaya. Bicara dalam bahasa usaha, bukan ceramah.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru karena biaya, Pak Galih bisa hemat: cetak dua sisi, tawarkan file digital, dan pisahkan kertas bekas. Kertas yang tidak terpakai itu uang yang tidak perlu keluar.',
              trust: 22,
              care: 24,
              reply: [
                'Saya bukan mau menambah biaya, Bang.',
                'Cetak dua sisi, tawarkan file digital, pisahkan kertas bekas. Kertas yang tidak terpakai itu uang yang tidak perlu keluar.'
              ],
              reaction: [
                'Hah, itu bahasa yang saya mengerti.',
                'Tapi pelanggan kadang tidak mau ribet.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin coba cetak dua sisi untuk pelanggan yang tidak keberatan.',
              trust: 12,
              care: 10,
              reply: [
                'Mungkin coba cetak dua sisi untuk pelanggan yang tidak keberatan.'
              ],
              reaction: [
                'Bisa dicoba. Tapi belum tentu semua pelanggan mau.'
              ]
            },
            {
              quality: 'weak',
              text: 'Sampah kertas itu masalah besar, lho.',
              trust: -6,
              care: 0,
              reply: [
                'Sampah kertas itu masalah besar, lho, Bang.'
              ],
              reaction: [
                'Iya, tapi saya juga harus makan. Jangan bicara seolah usaha saya tidak berarti.'
              ]
            }
          ]
        },
        {
          statement: [
            'Panas makin parah. Tapi apa hubungannya dengan kertas di toko saya?',
            'Saya cuma orang kecil.'
          ],
          press: {
            text: 'Apa dampak panas yang paling terasa di toko?',
            hint: 'Kaitkan sampah dengan panas, asap, dan kesehatan. Beri contoh yang terlihat di sekitar toko.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Sampah organik yang menumpuk menghasilkan gas metana, dan kertas yang dibakar menambah polusi. Mengelola sampah membantu menjaga suhu. Toko Bapak bisa jadi contoh.',
              trust: 24,
              care: 26,
              reply: [
                'Sampah organik yang menumpuk menghasilkan gas metana. Kertas yang dibakar menambah polusi.',
                'Mengelola sampah membantu menjaga suhu. Toko Bapak bisa jadi contoh untuk pedagang lain.'
              ],
              reaction: [
                'Oke, oke. Itu masuk akal.',
                'Saya akan coba cetak dua sisi dan pisahkan kertas bekas.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya jangan membakar kertas. Kumpulkan untuk didaur ulang.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya jangan membakar kertas, Bang. Kumpulkan untuk didaur ulang.'
              ],
              reaction: [
                'Kalau ada yang mau ambil, saya kumpulkan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau semua orang kecil berpikir begitu, tidak ada yang berubah.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau semua orang kecil berpikir begitu, tidak ada yang berubah.'
              ],
              reaction: [
                'Jangan meremehkan orang kecil. Justru kami yang paling kena panasnya.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Oke, oke. Saya akan coba cetak dua sisi dan pisahkan kertas bekas.' },
        { who: 'opponent', text: 'Kalau pelanggan tanya, saya bilang ini ide anak muda yang bawel.' },
        { who: 'opponent', text: 'Tapi kalau hemat, saya traktir kopi.' },
        { who: 'gala', text: 'Deal, Bang. Saya tagih minggu depan.' }
      ],
      fail: 'Galih butuh contoh yang langsung terasa di dompetnya, bukan ceramah tentang masalah besar.'
    },

    /* --------------------------------------------------------------- 3. RINO ELNINO */
    3: {
      name: 'Rino Elnino',
      type: 'Naturalis',
      job: 'Mahasiswa Seni',
      portrait: 'Rino Elnino2.webp',
      quote: 'Gue artis. Sampah? Itu bukan medium gue.',
      threshold: 55,
      opening: [
        'Eh. Siapa?',
        'Oh, Kevin. Mau lihat karya gue? Atau mau ngobrol soal panas yang bikin kulit gue perih?'
      ],
      rounds: [
        {
          statement: [
            'Gue artis. Sampah? Itu bukan medium gue.',
            'Gue bikin karya, bukan ngurus sampah.',
            'Jangan minta gue jadi tukang bersih-bersih.'
          ],
          press: {
            text: 'Karya seperti apa yang paling ingin Rino buat?',
            hint: 'Hargai seni sebagai medium pesan. Jangan merendahkan pilihan mediumnya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Sampah bisa jadi medium seni. Yang penting pesannya sampai dan limbahnya tidak dibakar. Karya lo bisa bikin orang berhenti dan berpikir.',
              trust: 22,
              care: 26,
              reply: [
                'Sampah bisa jadi medium seni.',
                'Yang penting pesannya sampai dan limbahnya tidak dibakar. Karya lo bisa bikin orang berhenti dan berpikir.'
              ],
              reaction: [
                'Hmm. Jadi bukan soal jadi tukang bersih-bersih.',
                'Tapi soal pesan.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin sampah bisa jadi bahan karya.',
              trust: 10,
              care: 10,
              reply: [
                'Mungkin sampah bisa jadi bahan karya.'
              ],
              reaction: [
                'Bisa. Tapi gue tidak mau karya gue kelihatan seperti tempat sampah.'
              ]
            },
            {
              quality: 'weak',
              text: 'Seni tidak akan menyelesaikan masalah sampah.',
              trust: -6,
              care: 0,
              reply: [
                'Seni tidak akan menyelesaikan masalah sampah.'
              ],
              reaction: [
                'Seni itu bukan solusi teknis. Tapi seni bisa mengubah cara orang melihat.'
              ]
            }
          ]
        },
        {
          statement: [
            'Gue sensitif panas. Kulit gue perih.',
            'Apa hubungannya dengan sampah?'
          ],
          press: {
            text: 'Apa yang paling Rino rasakan saat panas ekstrem?',
            hint: 'Hubungkan panas, polusi, dan sampah yang dibakar. Tunjukkan dampak personal.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Itu justru alasan untuk mengurangi pembakaran sampah dan menambah ruang hijau. Panas yang lo rasain bukan cuma cuaca; ada polusi dan sampah yang memburuk.',
              trust: 24,
              care: 28,
              reply: [
                'Itu justru alasan untuk mengurangi pembakaran sampah dan menambah ruang hijau.',
                'Panas yang lo rasain bukan cuma cuaca. Ada polusi dan sampah yang memburuk.'
              ],
              reaction: [
                'Damn. Oke, gue akan bikin mural dari sampah daur ulang.',
                'Bukan buat gaya-gayaan. Buat bikin orang lihat.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya jangan bakar sampah. Itu memperburuk panas.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya jangan bakar sampah. Itu memperburuk panas.'
              ],
              reaction: [
                'Gue tidak bakar sampah. Tapi gue ngerti maksud lo.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau panas, ya sudah pakai AC lebih banyak.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau panas, ya sudah pakai AC lebih banyak.'
              ],
              reaction: [
                'Itu justru nambah masalah. Lo pikir gue bodoh?'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Damn. Oke, gue akan bikin mural dari sampah daur ulang.' },
        { who: 'opponent', text: 'Bukan buat gaya-gayaan. Buat bikin orang lihat.' },
        { who: 'opponent', text: 'Kalau panas makin parah, karya gue juga ikut hilang.' },
        { who: 'gala', text: 'Dan kalau karyanya jadi, saya bantu dokumentasikan.' }
      ],
      fail: 'Rino butuh seni sebagai medium, bukan ceramah. Hargai karyanya, lalu hubungkan dengan dampak yang ia rasakan.'
    },

    /* --------------------------------------------------------------- 4. ARUM FATI */
    4: {
      name: 'Arum Fati',
      type: 'Konservator',
      job: 'Pemilik Rumah Makan',
      portrait: 'Arum Fati2.webp',
      quote: 'Bahan mahal, pembeli sering nyisa. Saya sudah capek lihat sampah makanan.',
      threshold: 55,
      opening: [
        'Eh, Kevin. Kamu jarang mampir lagi ke warung.',
        'Kalau mau bicara soal sampah, Ibu sudah capek. Sampah makanan itu bikin pusing.'
      ],
      rounds: [
        {
          statement: [
            'Saya jualan makanan. Bahan mahal, pembeli sering nyisa.',
            'Saya sudah capek lihat sampah makanan.',
            'Tapi mau bagaimana? Namanya juga warung.'
          ],
          press: {
            text: 'Apa yang paling bikin Ibu pusing dari sisa makanan?',
            hint: 'Akui masalahnya, lalu tawarkan solusi praktis yang tidak menambah beban warung.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bu Arum sudah melakukan bagiannya dengan porsi pas dan menanyakan pembeli. Saya bisa bantu buat catatan porsi dan ajak pembeli bawa wadah sendiri. Sisa yang layak bisa dibagikan, sisanya dikompos.',
              trust: 22,
              care: 26,
              reply: [
                'Ibu sudah melakukan bagiannya: porsi pas, dan menanyakan pembeli.',
                'Saya bisa bantu buat catatan porsi, ajak pembeli bawa wadah. Sisa yang layak dibagikan, sisanya dikompos.'
              ],
              reaction: [
                'Kamu ini ngajak ribet, tapi masuk akal.',
                'Ibu masih belum punya tempat kompos.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin porsi bisa disesuaikan sedikit, Bu.',
              trust: 10,
              care: 12,
              reply: [
                'Mungkin porsi bisa disesuaikan sedikit, Bu.'
              ],
              reaction: [
                'Porsi sudah Ibu sesuaikan. Kadang pembeli tetap pesan banyak.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau pembeli yang nyisa, mereka yang harus disalahkan.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau pembeli yang nyisa, mereka yang harus disalahkan, Bu.'
              ],
              reaction: [
                'Menyalahkan pembeli tidak membuat sampahnya hilang.'
              ]
            }
          ]
        },
        {
          statement: [
            'Sampah makanan bikin bau, tikus, lalat. Tapi saya tidak punya tempat mengolahnya.',
            'Saya cuma warung kecil.'
          ],
          press: {
            text: 'Kalau ada satu solusi sederhana, Ibu mau coba?',
            hint: 'Tawarkan solusi yang tidak menambah beban. Cari partner atau tetangga yang bisa membantu.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Sisa makanan bisa jadi kompos atau pakan ternak; yang penting dipisah. Saya bantu carikan tetangga yang punya komposter. Warung Ibu bisa jadi percontohan di sini.',
              trust: 24,
              care: 28,
              reply: [
                'Sisa makanan bisa jadi kompos atau pakan ternak. Yang penting dipisah dari plastik.',
                'Saya bantu carikan tetangga yang punya komposter. Warung Ibu bisa jadi percontohan.'
              ],
              reaction: [
                'Kamu ini ngajak ribet, tapi masuk akal.',
                'Besok Ibu siapkan dua tempat: satu untuk sisa makanan, satu untuk plastik.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya pisahkan sisa makanan dari plastik.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya pisahkan sisa makanan dari plastik, Bu.'
              ],
              reaction: [
                'Itu bisa Ibu lakukan. Tidak terlalu sulit.'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya sudah, kalau Ibu tidak mau repot.',
              trust: -8,
              care: 0,
              reply: [
                'Ya sudah, kalau Ibu tidak mau repot.'
              ],
              reaction: [
                'Jangan gampang menyerah. Kalau kamu sendiri menyerah, bagaimana Ibu mau berubah?'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Kamu ini ngajak ribet, tapi masuk akal.' },
        { who: 'opponent', text: 'Besok Ibu siapkan dua tempat: satu untuk sisa makanan, satu untuk plastik.' },
        { who: 'opponent', text: 'Kalau ada pembeli bawa wadah, Ibu kasih harga khusus.' },
        { who: 'gala', text: 'Saya bantu promosikan, Bu.' }
      ],
      fail: 'Arum butuh solusi yang tidak menambah beban warungnya. Akui kerja kerasnya dulu.'
    },

    /* --------------------------------------------------------------- 5. SIFA IRAWATI */
    5: {
      name: 'Sifa Irawati',
      type: 'Humanis',
      job: 'Tenaga Medis',
      portrait: 'Sifa Irawati2.webp',
      quote: 'Pasien demam dan diare meningkat. Saya sibuk. Sampah bukan prioritas saya.',
      threshold: 55,
      opening: [
        'Halo. Saya baru selesai shift.',
        'Kalau kamu mau bicara soal lingkungan, saya hanya bisa mendengar sebentar.'
      ],
      rounds: [
        {
          statement: [
            'Pasien demam dan diare meningkat. Saya sibuk.',
            'Sampah bukan prioritas saya.',
            'Saya hanya bisa mengobati, bukan mengatur lingkungan.'
          ],
          press: {
            text: 'Apa dampak lingkungan yang paling sering Ibu lihat pada pasien?',
            hint: 'Akui beban dokter, lalu hubungkan sampah dengan kesehatan. Beri peran yang realistis.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru karena Ibu melihat dampaknya, cerita Ibu bisa menggerakkan orang. Sampah organik dan genangan mempercepat penyakit. Satu himbauan di ruang tunggu bisa menjangkau ratusan orang.',
              trust: 22,
              care: 26,
              reply: [
                'Saya tidak menambah beban Ibu.',
                'Justru karena Ibu yang melihat dampaknya, cerita Ibu bisa menggerakkan orang. Satu himbauan di ruang tunggu bisa menjangkau ratusan pasien.'
              ],
              reaction: [
                'Hmm. Saya belum pernah melihatnya sebagai bagian dari tugas saya.',
                'Tapi itu masuk akal.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin Ibu bisa mengingatkan pasien soal kebersihan lingkungan.',
              trust: 12,
              care: 10,
              reply: [
                'Mungkin Ibu bisa mengingatkan pasien soal kebersihan lingkungan.'
              ],
              reaction: [
                'Saya sudah mengingatkan soal kebersihan. Tapi mungkin belum soal sampah.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau dokter tidak peduli, siapa yang akan peduli?',
              trust: -6,
              care: 0,
              reply: [
                'Kalau dokter tidak peduli, siapa yang akan peduli?'
              ],
              reaction: [
                'Saya peduli. Tapi saya juga manusia yang punya batas.'
              ]
            }
          ]
        },
        {
          statement: [
            'Rumah sakit juga menghasilkan limbah. Tapi itu sudah ada aturannya.',
            'Saya tidak mau mencampuri urusan sampah rumah tangga.'
          ],
          press: {
            text: 'Apa yang bisa dilakukan tenaga medis tanpa mencampuri urusan rumah tangga pasien?',
            hint: 'Tawarkan peran edukasi yang ringan dan tidak menambah beban medis.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Betul, dan justru karena itu masyarakat perlu tahu cara memilah sampah rumah tangga agar tidak bercampur dengan limbah medis. Dokter adalah pendidik yang paling dipercaya.',
              trust: 24,
              care: 28,
              reply: [
                'Betul, dan justru karena itu masyarakat perlu tahu cara memilah sampah rumah tangga.',
                'Agar sampah rumah tangga tidak bercampur dengan limbah medis. Dokter adalah pendidik yang paling dipercaya.'
              ],
              reaction: [
                'Baik. Saya akan pasang poster di ruang tunggu.',
                'Saya juga akan ingatkan pasien soal sampah dan genangan.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya edukasi pasien soal sampah rumah tangga bisa membantu.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya edukasi pasien soal sampah rumah tangga bisa membantu.'
              ],
              reaction: [
                'Itu masih bisa saya lakukan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Aturan saja tidak cukup kalau tidak ada yang peduli.',
              trust: -8,
              care: 0,
              reply: [
                'Aturan saja tidak cukup kalau tidak ada yang peduli.'
              ],
              reaction: [
                'Jangan bicara seolah kami tidak peduli. Kami bekerja dengan aturan yang ketat.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Baik. Saya akan pasang poster di ruang tunggu.' },
        { who: 'opponent', text: 'Saya juga akan ingatkan pasien soal sampah dan genangan.' },
        { who: 'opponent', text: 'Ternyata mengobati bukan hanya soal obat.' },
        { who: 'gala', text: 'Dan lingkungan yang bersih adalah obat pencegahan.' }
      ],
      fail: 'Sifa butuh peran yang realistis. Jangan menambah beban, tunjukkan dampak yang ia lihat sendiri.'
    },

    /* --------------------------------------------------------------- 6. HUSSAIN ALKAR */
    6: {
      name: 'Hussain Alkar',
      type: 'Cendekia',
      job: 'Dosen',
      portrait: 'Hussain Alkar2.webp',
      quote: 'Isu iklim harus disampaikan cepat dan tepat. Sampah ini hanya bagian kecil.',
      threshold: 55,
      opening: [
        'Kamu terlambat, Kevin.',
        'Waktu kita terbatas. Kalau mau bicara, langsung ke intinya.'
      ],
      rounds: [
        {
          statement: [
            'Isu iklim harus disampaikan cepat dan tepat.',
            'Sampah ini hanya bagian kecil.',
            'Jangan buang waktu dengan hal yang tidak strategis.'
          ],
          press: {
            text: 'Menurut Pak Hussain, mengapa sampah dianggap tidak strategis?',
            hint: 'Jangan melawan kerangka berpikirnya. Tunjukkan bahwa sampah adalah pintu masuk yang strategis.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru sampah adalah pintu masuk paling dekat. Semua orang menghasilkan sampah, jadi mudah dijelaskan dan langsung berdampak. Dari situ kita bisa bicara iklim.',
              trust: 22,
              care: 24,
              reply: [
                'Justru karena semua orang menghasilkan sampah, isu ini paling dekat.',
                'Mudah dijelaskan, langsung berdampak. Dari situ kita bisa bicara iklim.'
              ],
              reaction: [
                'Hmm. Kamu membalik kerangka saya.',
                'Tapi saya masih perlu bukti bahwa pendekatan ini efektif.'
              ]
            },
            {
              quality: 'okay',
              text: 'Sampah bisa jadi contoh konkret untuk menjelaskan isu iklim.',
              trust: 10,
              care: 10,
              reply: [
                'Sampah bisa jadi contoh konkret untuk menjelaskan isu iklim.'
              ],
              reaction: [
                'Contoh konkret memang membantu. Tapi jangan berhenti di contoh.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau sampah dianggap kecil, isu besar juga tidak akan selesai.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau sampah dianggap kecil, isu besar juga tidak akan selesai.'
              ],
              reaction: [
                'Jangan memutarbalikkan prioritas. Saya tidak mengatakan sampah tidak penting.'
              ]
            }
          ]
        },
        {
          statement: [
            'Kamu terlalu emosional. Data dulu, baru bicara.',
            'Tanpa data, semua ini hanya cerita.'
          ],
          press: {
            text: 'Data seperti apa yang Pak Hussain anggap cukup?',
            hint: 'Akui pentingnya data, lalu tunjukkan bahwa cerita membuat data menggerakkan orang.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Data penting, tapi data tanpa cerita tidak menggerakkan. Saya pakai data sampah lokal plus cerita warga. Itu yang membuat orang mendengar.',
              trust: 24,
              care: 26,
              reply: [
                'Saya setuju, data penting.',
                'Tapi data tanpa cerita tidak menggerakkan. Saya pakai data sampah lokal plus cerita warga.'
              ],
              reaction: [
                'Data dan cerita memang harus jalan bersama.',
                'Saya akan bantu carikan data lokal untuk kampanyemu.'
              ]
            },
            {
              quality: 'okay',
              text: 'Saya akan siapkan data pendukung.',
              trust: 12,
              care: 10,
              reply: [
                'Saya akan siapkan data pendukung.'
              ],
              reaction: [
                'Bagus. Tapi jangan lupa: data harus bisa dipahami orang biasa.'
              ]
            },
            {
              quality: 'weak',
              text: 'Data bisa dicari nanti. Yang penting semangat.',
              trust: -8,
              care: 0,
              reply: [
                'Data bisa dicari nanti. Yang penting semangat.'
              ],
              reaction: [
                'Semangat tanpa data hanya jadi kebisingan.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Hmm. Mungkin pendekatanmu tidak salah.' },
        { who: 'opponent', text: 'Data dan cerita memang harus jalan bersama.' },
        { who: 'opponent', text: 'Saya akan bantu carikan data lokal untuk kampanyemu.' },
        { who: 'gala', text: 'Terima kasih, Pak. Saya akan pastikan datanya tidak berhenti di buku.' }
      ],
      fail: 'Hussain butuh kerangka yang rapi. Akui pentingnya data, lalu tunjukkan nilai cerita.'
    },

    /* --------------------------------------------------------------- 7. AVAN CHANIAGO */
    7: {
      name: 'Avan Chaniago',
      type: 'Naturalis',
      job: 'Sopir Travel',
      portrait: 'Avan Chaniago2.webp',
      quote: 'Saya butuh jalan terus untuk cari nafkah. Mau hemat bagaimana?',
      threshold: 55,
      opening: [
        'Kevin! Abang baru balik dari Batusangkar.',
        'Jalan panas, bensin mahal. Mau ngobrol apa?'
      ],
      rounds: [
        {
          statement: [
            'Saya sopir travel. Bensin makin mahal, jalan makin panas.',
            'Mau hemat bagaimana?',
            'Saya butuh jalan terus untuk cari nafkah.'
          ],
          press: {
            text: 'Perjalanan seperti apa yang paling sering membuat bahan bakar terbuang?',
            hint: 'Bicara dalam bahasa penghematan dan keselamatan. Jangan menghakimi profesinya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Abang sudah merasakan biaya bahan bakar. Servis rutin, gabung perjalanan, dan kurangi perjalanan kosong bisa menghemat. Itu juga mengurangi polusi.',
              trust: 22,
              care: 24,
              reply: [
                'Abang sudah merasakan biaya bahan bakar.',
                'Servis rutin, gabung perjalanan, kurangi perjalanan kosong. Itu menghemat uang dan mengurangi polusi.'
              ],
              reaction: [
                'Itu masuk akal. Kadang Abang memang jalan kosong.',
                'Tapi susah mengatur penumpang.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin bisa coba atur jadwal supaya tidak banyak perjalanan kosong.',
              trust: 10,
              care: 10,
              reply: [
                'Mungkin bisa coba atur jadwal supaya tidak banyak perjalanan kosong.'
              ],
              reaction: [
                'Bisa dicoba, tapi tidak selalu bisa diatur.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Abang tidak mau berubah, ya polusi terus.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau Abang tidak mau berubah, ya polusi terus.'
              ],
              reaction: [
                'Jangan gampang menuduh. Abang juga butuh makan.'
              ]
            }
          ]
        },
        {
          statement: [
            'Alam itu luas. Sampah sedikit tidak apa-apa.',
            'Saya buang di tempatnya, kok.'
          ],
          press: {
            text: 'Apa yang paling sering Abang lihat di jalan?',
            hint: 'Tunjukkan bahwa sampah kecil menumpuk. Tawarkan kebiasaan yang cocok untuk orang yang sering bepergian.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Sedikit demi sedikit, di setiap jalan, sampah menumpuk. Bawa botol dan tas sendiri, jangan buang di jalan. Itu langkah kecil yang menular ke penumpang.',
              trust: 24,
              care: 28,
              reply: [
                'Sedikit demi sedikit, di setiap jalan, sampah menumpuk.',
                'Bawa botol dan tas sendiri, jangan buang di jalan. Itu langkah kecil yang menular ke penumpang.'
              ],
              reaction: [
                'Kamu benar juga. Saya akan bawa botol dan ingatkan penumpang.',
                'Kalau ada penumpang buang sampah sembarangan, saya tegur.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya bawa botol sendiri dan taruh sampah sampai ketemu tong.',
              trust: 12,
              care: 12,
              reply: [
                'Setidaknya bawa botol sendiri dan taruh sampah sampai ketemu tong.'
              ],
              reaction: [
                'Itu bisa Abang lakukan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya sudah, kalau Abang merasa tidak berdampak.',
              trust: -8,
              care: 0,
              reply: [
                'Ya sudah, kalau Abang merasa tidak berdampak.'
              ],
              reaction: [
                'Jangan menyerah begitu. Kalau kamu sendiri menyerah, bagaimana Abang mau berubah?'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Kamu benar juga. Saya akan bawa botol dan ingatkan penumpang.' },
        { who: 'opponent', text: 'Kalau ada penumpang buang sampah sembarangan, saya tegur.' },
        { who: 'opponent', text: 'Bumi ini rumah kita juga, bukan cuma tempat kerja.' },
        { who: 'gala', text: 'Dan Abang yang paling tahu jalan pulangnya.' }
      ],
      fail: 'Avan butuh langkah yang cocok untuk orang yang sering di jalan. Jangan menghakimi profesinya.'
    },

    /* --------------------------------------------------------------- 8. ADELIA */
    8: {
      name: 'Adelia',
      type: 'Cendekia',
      job: 'Peneliti',
      portrait: 'Adelia4.webp',
      quote: 'Sampah elektronik? Bisa jadi bahan eksperimen.',
      threshold: 55,
      opening: [
        'Eh, Halo! Kamu mau lihat eksperimen saya?',
        'Tapi jangan sentuh yang itu. Itu belum stabil.'
      ],
      rounds: [
        {
          statement: [
            'Teknologi itu alat. Sampah elektronik? Bisa jadi bahan eksperimen.',
            'Saya suka membongkar barang.',
            'Limbahnya? Nanti dipikirkan.'
          ],
          press: {
            text: 'Bahan apa yang paling berbahaya dari barang elektronik bekas?',
            hint: 'Akui rasa ingin tahunya, lalu jelaskan risiko bahan berbahaya dengan bahasa sains.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Betul, tapi baterai dan komponen mengandung logam berat. Harus dikelola di tempat khusus, bukan dibakar. Eksperimen boleh, tapi limbahnya jangan ke lingkungan.',
              trust: 22,
              care: 26,
              reply: [
                'Betul, teknologi itu alat. Tapi baterai dan komponen mengandung logam berat.',
                'Harus dikelola di tempat khusus, bukan dibakar. Eksperimen boleh, tapi limbahnya jangan ke lingkungan.'
              ],
              reaction: [
                'Hmm. Logam berat. Itu masuk akal.',
                'Tapi saya tidak punya tempat khusus.'
              ]
            },
            {
              quality: 'okay',
              text: 'Sebaiknya sampah elektronik dikumpulkan di tempat khusus.',
              trust: 10,
              care: 10,
              reply: [
                'Sebaiknya sampah elektronik dikumpulkan di tempat khusus.'
              ],
              reaction: [
                'Iya, kalau ada. Masalahnya belum tentu ada.'
              ]
            },
            {
              quality: 'weak',
              text: 'Main-main dengan sampah elektronik itu berbahaya.',
              trust: -6,
              care: 0,
              reply: [
                'Main-main dengan sampah elektronik itu berbahaya.'
              ],
              reaction: [
                'Saya tahu risikonya. Jangan bicara seperti saya anak kecil.'
              ]
            }
          ]
        },
        {
          statement: [
            'Kalau tidak ada yang mengolah, ya saya simpan.',
            'Saya tidak mau membuang sembarangan.'
          ],
          press: {
            text: 'Apa yang membuat Adelia belum menemukan tempat pengolahan?',
            hint: 'Tawarkan solusi kolaboratif. Jangan menyuruh berhenti bereksperimen.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Menyimpan sudah lebih baik daripada membuang sembarangan. Ayo cari dropbox e-waste atau bank sampah. Kalau tidak ada, kita bisa mulai kumpulkan di kampus.',
              trust: 24,
              care: 28,
              reply: [
                'Menyimpan sudah lebih baik daripada membuang sembarangan.',
                'Ayo cari dropbox e-waste atau bank sampah. Kalau tidak ada, kita bisa mulai kumpulkan di kampus.'
              ],
              reaction: [
                'Oke. Saya akan bantu buat kotak pengumpulan e-waste.',
                'Tapi jangan minta saya berhenti membongkar barang.'
              ]
            },
            {
              quality: 'okay',
              text: 'Kita bisa cari dropbox e-waste bersama.',
              trust: 12,
              care: 12,
              reply: [
                'Kita bisa cari dropbox e-waste bersama.'
              ],
              reaction: [
                'Boleh. Saya suka mencari hal baru.'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya sudah, simpan saja sampai menumpuk.',
              trust: -8,
              care: 0,
              reply: [
                'Ya sudah, simpan saja sampai menumpuk.'
              ],
              reaction: [
                'Menyimpan tanpa rencana juga bukan solusi.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Oke. Saya akan bantu buat kotak pengumpulan e-waste.' },
        { who: 'opponent', text: 'Tapi jangan minta saya berhenti membongkar barang.' },
        { who: 'opponent', text: 'Saya hanya akan membongkar yang aman.' },
        { who: 'gala', text: 'Dan limbahnya kita kirim ke tempat yang benar.' }
      ],
      fail: 'Adelia butuh solusi yang tetap menghargai rasa ingin tahunya. Jangan melarang, arahkan.'
    },

    /* --------------------------------------------------------------- 9. ZIA SINAGA */
    9: {
      name: 'Zia Sinaga',
      type: 'Humanis',
      job: 'Penggalang Pramuka',
      portrait: 'Zia Sinaga2.webp',
      quote: 'Pramuka itu peduli lingkungan. Tapi orang lain tetap buang sampah.',
      threshold: 55,
      opening: [
        'Kak, kenapa ya orang-orang buang sampah sembarangan?',
        'Aku capek kalau harus bersih-bersih sendirian.'
      ],
      rounds: [
        {
          statement: [
            'Pramuka itu peduli lingkungan.',
            'Tapi orang lain tetap buang sampah.',
            'Aku capek jadi yang selalu bersih-bersih.'
          ],
          press: {
            text: 'Apa yang paling membuat Zia capek selama ini?',
            hint: 'Akui kelelahannya, lalu ubah beban pribadi menjadi sistem bersama.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Kelelahan itu tanda kerja kita belum adil. Mari buat sistem: jadwal piket, tempat sampah terpisah, dan ajak yang lain. Zia tidak harus sendirian.',
              trust: 22,
              care: 26,
              reply: [
                'Kelelahan itu tanda kerja kita belum adil, bukan tanda Zia lemah.',
                'Mari buat sistem: jadwal piket, tempat sampah terpisah, dan ajak yang lain. Zia tidak harus sendirian.'
              ],
              reaction: [
                'Iya... aku selama ini mengerjakan semuanya sendiri.',
                'Tapi apakah teman-teman mau ikut?'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin kita bisa ajak teman-teman untuk kerja bakti.',
              trust: 10,
              care: 10,
              reply: [
                'Mungkin kita bisa ajak teman-teman untuk kerja bakti.'
              ],
              reaction: [
                'Bisa dicoba. Tapi biasanya cuma sebentar semangatnya.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Zia capek, ya sudah berhenti.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau Zia capek, ya sudah berhenti.'
              ],
              reaction: [
                'Kalau aku berhenti, sampahnya makin banyak. Bukan itu yang aku mau.'
              ]
            }
          ]
        },
        {
          statement: [
            'Kak, apa gunanya satu orang?',
            'Perubahan besar itu dari orang besar.'
          ],
          press: {
            text: 'Siapa yang paling bisa Zia ajak mulai dari sekarang?',
            hint: 'Tunjukkan bahwa satu orang yang konsisten bisa mengubah kelompok.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Satu orang yang konsisten bisa mengubah kebiasaan kelompok. Zia sudah membuktikannya di pramuka. Kalau Zia mengajak, yang lain akan ikut.',
              trust: 24,
              care: 28,
              reply: [
                'Satu orang yang konsisten bisa mengubah kebiasaan kelompok.',
                'Zia sudah membuktikannya di pramuka. Kalau Zia mengajak, yang lain akan ikut.'
              ],
              reaction: [
                'Kak, aku akan usul program sampah di pramuka.',
                'Bukan cuma bersih-bersih, tapi pemilahan dan edukasi.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya satu orang bisa jadi contoh.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya satu orang bisa jadi contoh.'
              ],
              reaction: [
                'Iya. Tapi aku ingin lebih dari sekadar contoh.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau merasa tidak berguna, ya jangan mulai.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau merasa tidak berguna, ya jangan mulai.'
              ],
              reaction: [
                'Kak, jangan begitu. Aku sedang berusaha.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Kak, aku akan usul program sampah di pramuka.' },
        { who: 'opponent', text: 'Bukan cuma bersih-bersih, tapi pemilahan dan edukasi.' },
        { who: 'opponent', text: 'Aku tidak akan sendirian lagi.' },
        { who: 'gala', text: 'Itu baru namanya penggalang. Menggalang orang, bukan cuma sampah.' }
      ],
      fail: 'Zia butuh dukungan, bukan dimatikan semangatnya. Ubah beban pribadinya menjadi gerakan bersama.'
    },

    /* --------------------------------------------------------------- 10. IGNATIUS BARA */
    10: {
      name: 'Ignatius Bara',
      type: 'Humanis',
      job: 'Petugas Pemadam Kebakaran',
      portrait: 'Ignatius Bara3.webp',
      quote: 'Kebakaran sering terjadi. Kadang karena puntung, kadang karena sampah dibakar.',
      threshold: 55,
      opening: [
        'Halo. Saya baru selesai latihan.',
        'Kalau soal kebakaran, saya banyak cerita. Tapi saya juga lelah melihatnya.'
      ],
      rounds: [
        {
          statement: [
            'Kebakaran sering terjadi. Kadang karena puntung, kadang karena sampah dibakar.',
            'Kami sudah sosialisasi, tapi masyarakat susah diatur.',
            'Kami kewalahan.'
          ],
          press: {
            text: 'Apa pemicu kebakaran yang paling sering Bapak temui?',
            hint: 'Akui kerja keras petugas, lalu tawarkan pencegahan yang melibatkan warga.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru itu, Pak. Membakar sampah berisiko dan menambah polusi. Lebih aman dipilah dan diangkut. Damkar bisa jadi contoh.',
              trust: 22,
              care: 24,
              reply: [
                'Justru itu, Pak. Membakar sampah berisiko dan menambah polusi.',
                'Lebih aman dipilah dan diangkut. Damkar bisa jadi contoh untuk warga.'
              ],
              reaction: [
                'Betul. Pencegahan lebih murah daripada memadamkan.',
                'Tapi warga butuh tempat sampah yang jelas.'
              ]
            },
            {
              quality: 'okay',
              text: 'Sosialisasi soal bahaya membakar sampah perlu terus dilakukan.',
              trust: 10,
              care: 10,
              reply: [
                'Sosialisasi soal bahaya membakar sampah perlu terus dilakukan.'
              ],
              reaction: [
                'Iya, tapi sosialisasi saja tidak cukup.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau masyarakat susah diatur, ya sudah.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau masyarakat susah diatur, ya sudah.'
              ],
              reaction: [
                'Jangan menyerah. Kami juga tidak menyerah memadamkan api.'
              ]
            }
          ]
        },
        {
          statement: [
            'Musim kemarau, sampah kering di mana-mana.',
            'Kami butuh bantuan warga.'
          ],
          press: {
            text: 'Bantuan warga seperti apa yang paling dibutuhkan?',
            hint: 'Tawarkan kerja bakti dan pencegahan yang dipimpin Damkar.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Kerja bakti membersihkan sampah kering bisa mencegah kebakaran. Damkar bisa memimpin, warga ikut. Itu mengurangi beban Bapak.',
              trust: 24,
              care: 28,
              reply: [
                'Kerja bakti membersihkan sampah kering bisa mencegah kebakaran.',
                'Damkar bisa memimpin, warga ikut. Itu mengurangi beban Bapak.'
              ],
              reaction: [
                'Betul. Saya akan ajak warga kerja bakti bulan ini.',
                'Terima kasih sudah mengingatkan.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin bisa diadakan kerja bakti bersama.',
              trust: 12,
              care: 12,
              reply: [
                'Mungkin bisa diadakan kerja bakti bersama.'
              ],
              reaction: [
                'Itu ide bagus. Kami bisa bantu koordinasi.'
              ]
            },
            {
              quality: 'weak',
              text: 'Itu sudah tugas Damkar.',
              trust: -8,
              care: 0,
              reply: [
                'Itu sudah tugas Damkar.'
              ],
              reaction: [
                'Memadamkan api adalah tugas kami. Mencegahnya tugas kita bersama.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Betul. Pencegahan lebih murah daripada memadamkan.' },
        { who: 'opponent', text: 'Saya akan ajak warga kerja bakti bulan ini.' },
        { who: 'opponent', text: 'Terima kasih sudah mengingatkan.' },
        { who: 'gala', text: 'Saya ikut, Pak. Bawa sapu dan teman-teman.' }
      ],
      fail: 'Bara butuh pencegahan yang melibatkan warga. Jangan menyerahkan semuanya ke petugas.'
    },

    /* --------------------------------------------------------------- 11. ASMAWI KOSMAN */
    11: {
      name: 'Asmawi Kosman',
      type: 'Konservator',
      job: 'Pemilik Kos',
      portrait: 'Asmawi Kosman2.webp',
      quote: 'Air mati tiga hari. Penghuni komplain. Saya sibuk, sampah juga menumpuk.',
      threshold: 55,
      opening: [
        'Kenapa? Kalau mau nyari kos, kosan saya penuh.',
        'Kalau mau ngobrol, cepat. Air mati tiga hari ini.'
      ],
      rounds: [
        {
          statement: [
            'Air mati tiga hari. Penghuni komplain.',
            'Saya sibuk, sampah juga menumpuk.',
            'Saya sudah capek ngurus kosan.'
          ],
          press: {
            text: 'Apa yang paling membuat Bapak frustrasi dari masalah air ini?',
            hint: 'Hubungkan sampah dengan saluran air. Tawarkan bantuan bersama, bukan menyalahkan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Sampah yang menutup saluran dan sumur resapan memperparah krisis air. Mari bersihkan bersama penghuni. Itu juga mengurangi beban Bapak.',
              trust: 22,
              care: 26,
              reply: [
                'Sampah yang menutup saluran dan sumur resapan memperparah krisis air.',
                'Mari bersihkan bersama penghuni. Itu juga mengurangi beban Bapak.'
              ],
              reaction: [
                'Hmm. Saya belum pernah menghubungkannya.',
                'Tapi penghuni susah diajak.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin sampah di sekitar kosan perlu dibersihkan bersama.',
              trust: 10,
              care: 10,
              reply: [
                'Mungkin sampah di sekitar kosan perlu dibersihkan bersama.'
              ],
              reaction: [
                'Bisa, tapi saya tidak punya waktu mengawasi.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau Bapak sibuk, ya sampahnya tetap menumpuk.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau Bapak sibuk, ya sampahnya tetap menumpuk.'
              ],
              reaction: [
                'Kamu tidak tahu betapa capeknya mengurus kosan sendirian.'
              ]
            }
          ]
        },
        {
          statement: [
            'Mereka anak muda, susah diatur.',
            'Saya tidak punya waktu mengurus satu per satu.'
          ],
          press: {
            text: 'Aturan seperti apa yang pernah Bapak coba?',
            hint: 'Tawarkan sistem yang mengurangi beban pemilik, bukan menambahinya.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Justru dengan melibatkan penghuni, beban Bapak berkurang: jadwal piket dan pemilahan sampah. Anak muda mau terlibat kalau ada aturan jelas dan contoh dari pemilik.',
              trust: 24,
              care: 28,
              reply: [
                'Justru dengan melibatkan penghuni, beban Bapak berkurang.',
                'Jadwal piket dan pemilahan sampah. Anak muda mau terlibat kalau ada aturan jelas dan contoh dari pemilik.'
              ],
              reaction: [
                'Hmm. Saya akan buat jadwal piket dan tempat sampah terpisah.',
                'Kalau mereka tidak ikut, saya tegur.'
              ]
            },
            {
              quality: 'okay',
              text: 'Buat aturan sederhana dan jadwal piket.',
              trust: 12,
              care: 12,
              reply: [
                'Buat aturan sederhana dan jadwal piket.'
              ],
              reaction: [
                'Itu bisa saya coba.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau tidak bisa diatur, ya sudah.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau tidak bisa diatur, ya sudah.'
              ],
              reaction: [
                'Jangan gampang menyerah. Saya juga tidak menyerah dengan kosan ini.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Hmm. Saya akan buat jadwal piket dan tempat sampah terpisah.' },
        { who: 'opponent', text: 'Kalau mereka tidak ikut, saya tegur.' },
        { who: 'opponent', text: 'Air dan sampah ternyata satu masalah.' },
        { who: 'gala', text: 'Dan penghuni yang sehat membuat kosan lebih tenang.' }
      ],
      fail: 'Asmawi butuh sistem yang mengurangi bebannya. Jangan menambah pekerjaan, bantu bagi peran.'
    },

    /* --------------------------------------------------------------- 12. KAVI KAWARIS */
    12: {
      name: 'Kavi Kawaris',
      type: 'Naturalis',
      job: 'Barista dan Pemilik Cafe',
      portrait: 'Kavi Kawaris2.webp',
      quote: 'Ampas kopi dan cup sekali pakai menumpuk. Tapi saya tidak mau mengganggu pengalaman pelanggan.',
      threshold: 55,
      opening: [
        'Halo. Saya Kavi. Mau kopi dulu?',
        'Atau mau bicara soal sesuatu yang lebih serius?'
      ],
      rounds: [
        {
          statement: [
            'Kopi dan ketenangan. Tapi sampah cup dan ampas kopi menumpuk.',
            'Saya tidak mau mengganggu pengalaman pelanggan.',
            'Saya juga tidak punya waktu mengurus semuanya.'
          ],
          press: {
            text: 'Bagian mana dari operasional cafe yang paling menghasilkan sampah?',
            hint: 'Tawarkan solusi yang tetap menjaga pengalaman pelanggan, bahkan menambah nilai.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Ampas kopi bisa jadi kompos; cup sekali pakai bisa dikurangi dengan tumbler atau cup yang bisa dipakai ulang. Pelanggan justru menghargai cafe yang peduli.',
              trust: 22,
              care: 26,
              reply: [
                'Ampas kopi bisa jadi kompos. Cup sekali pakai bisa dikurangi dengan tumbler atau cup yang bisa dipakai ulang.',
                'Pelanggan justru menghargai cafe yang peduli.'
              ],
              reaction: [
                'Hmm. Itu bisa jadi nilai tambah.',
                'Tapi saya perlu tempat dan promosi.'
              ]
            },
            {
              quality: 'okay',
              text: 'Mungkin bisa mulai dari memisahkan ampas kopi.',
              trust: 10,
              care: 10,
              reply: [
                'Mungkin bisa mulai dari memisahkan ampas kopi.'
              ],
              reaction: [
                'Itu bisa dilakukan tanpa mengganggu pelanggan.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau tidak mau repot, ya sampahnya terus menumpuk.',
              trust: -6,
              care: 0,
              reply: [
                'Kalau tidak mau repot, ya sampahnya terus menumpuk.'
              ],
              reaction: [
                'Saya tidak menolak. Saya hanya mencari cara yang tidak merusak suasana.'
              ]
            }
          ]
        },
        {
          statement: [
            'Masalah iklim terlalu besar untuk satu cafe.',
            'Apa pengaruh saya?'
          ],
          press: {
            text: 'Apa yang paling ingin Kavi ubah dari kebiasaan pelanggan?',
            hint: 'Tunjukkan efek berantai dari satu cafe ke banyak pelanggan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Satu cafe bisa menginspirasi banyak pelanggan. Itu ripple effect. Kalau Kopi Kavi memulai, pelanggan akan bercerita.',
              trust: 24,
              care: 28,
              reply: [
                'Satu cafe bisa menginspirasi banyak pelanggan. Itu ripple effect.',
                'Kalau Kopi Kavi memulai, pelanggan akan bercerita.'
              ],
              reaction: [
                'Oke. Saya akan sediakan tempat ampas kopi dan promosi tumbler.',
                'Kalau pelanggan bawa tumbler, saya kasih potongan.'
              ]
            },
            {
              quality: 'okay',
              text: 'Setidaknya satu cafe bisa jadi contoh.',
              trust: 12,
              care: 10,
              reply: [
                'Setidaknya satu cafe bisa jadi contoh.'
              ],
              reaction: [
                'Satu contoh memang lebih baik dari nol.'
              ]
            },
            {
              quality: 'weak',
              text: 'Kalau semua merasa kecil, tidak ada yang mulai.',
              trust: -8,
              care: 0,
              reply: [
                'Kalau semua merasa kecil, tidak ada yang mulai.'
              ],
              reaction: [
                'Jangan membuat saya merasa tidak berguna. Saya sedang mencoba.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Oke. Saya akan sediakan tempat ampas kopi dan promosi tumbler.' },
        { who: 'opponent', text: 'Kalau pelanggan bawa tumbler, saya kasih potongan.' },
        { who: 'opponent', text: 'Kopi yang enak juga harus ramah lingkungan.' },
        { who: 'gala', text: 'Saya pesan satu, tanpa cup sekali pakai.' }
      ],
      fail: 'Kavi butuh solusi yang menjaga pengalaman pelanggan. Tunjukkan bahwa peduli lingkungan bisa menambah nilai.'
    },

    /* --------------------------------------------------------------- 13. DISTI FADRI */
    13: {
      name: 'Disti Fadri',
      type: 'Cendekia',
      job: 'Jurnalis',
      portrait: 'Disti Fadri2.webp',
      quote: 'Media mengendalikan persepsi. Isu sampah mudah dipelintir.',
      threshold: 55,
      opening: [
        'Hi. Kamu mau tau rahasia mengendalikan dunia?',
        'Becanda. Tapi media memang punya kekuatan besar.'
      ],
      rounds: [
        {
          statement: [
            'Media mengendalikan persepsi. Isu sampah mudah dipelintir.',
            'Kamu mau saya jadi buzzer?',
            'Saya tidak mau jadi alat propaganda.'
          ],
          press: {
            text: 'Apa yang membedakan jurnalis dengan buzzer bagi Disti?',
            hint: 'Akui kekuatan media, lalu tawarkan peran jurnalisme yang memberi konteks.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Bukan buzzer; jurnalis yang memberi konteks. Angkat data sampah lokal dengan cerita manusia, bukan sekadar angka. Itu yang membedakan informasi dan propaganda.',
              trust: 22,
              care: 24,
              reply: [
                'Bukan buzzer. Jurnalis yang memberi konteks.',
                'Angkat data sampah lokal dengan cerita manusia, bukan sekadar angka. Itu yang membedakan informasi dan propaganda.'
              ],
              reaction: [
                'Hah. Kamu tidak cuma idealis.',
                'Tapi konten lingkungan sepi peminat.'
              ]
            },
            {
              quality: 'okay',
              text: 'Media bisa membantu menyebarkan informasi yang benar.',
              trust: 10,
              care: 10,
              reply: [
                'Media bisa membantu menyebarkan informasi yang benar.'
              ],
              reaction: [
                'Bisa. Tapi informasi benar saja tidak cukup.'
              ]
            },
            {
              quality: 'weak',
              text: 'Media memang suka memelintir semuanya.',
              trust: -6,
              care: 0,
              reply: [
                'Media memang suka memelintir semuanya.'
              ],
              reaction: [
                'Jangan menyamakan semua media. Saya bekerja dengan prinsip.'
              ]
            }
          ]
        },
        {
          statement: [
            'Konten lingkungan sepi peminat.',
            'Orang lebih suka berita sensasional.'
          ],
          press: {
            text: 'Berita lingkungan seperti apa yang menurut Disti bisa menarik?',
            hint: 'Kaitkan sampah dengan masalah sehari-hari: banjir, harga, kesehatan.'
          },
          choices: [
            {
              quality: 'strong',
              text: 'Buat relevan: banjir, harga, kesehatan. Sampah bukan isu jauh. Kalau dikemas dengan cerita, orang akan menonton.',
              trust: 24,
              care: 28,
              reply: [
                'Buat relevan: banjir, harga, kesehatan. Sampah bukan isu jauh.',
                'Kalau dikemas dengan cerita, orang akan menonton.'
              ],
              reaction: [
                'Hah. Kamu tidak cuma idealis.',
                'Saya akan buat liputan kecil soal sampah di pasar.'
              ]
            },
            {
              quality: 'okay',
              text: 'Coba kaitkan sampah dengan masalah sehari-hari.',
              trust: 12,
              care: 12,
              reply: [
                'Coba kaitkan sampah dengan masalah sehari-hari.'
              ],
              reaction: [
                'Itu sudut yang bisa dijual.'
              ]
            },
            {
              quality: 'weak',
              text: 'Ya sudah, kalau tidak ada yang nonton.',
              trust: -8,
              care: 0,
              reply: [
                'Ya sudah, kalau tidak ada yang nonton.'
              ],
              reaction: [
                'Kalau kita menyerah, isu ini tetap tenggelam.'
              ]
            }
          ]
        }
      ],
      win: [
        { who: 'opponent', text: 'Hah. Kamu tidak cuma idealis.' },
        { who: 'opponent', text: 'Saya akan buat liputan kecil soal sampah di pasar.' },
        { who: 'opponent', text: 'Kalau berhasil, kamu jadi narasumber.' },
        { who: 'gala', text: 'Siap. Tapi jangan dipelintir, ya.' }
      ],
      fail: 'Disti butuh sudut yang relevan dan berbasis cerita. Jangan menyerah pada sensasionalisme.'
    }
  };
})();
