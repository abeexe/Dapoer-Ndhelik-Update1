// ===== NAVIGASI (tombol kembali HP ikut berfungsi) =====
function showSlide() {
    const target = document.getElementById(location.hash.slice(1)) || document.getElementById("home");
    document.querySelectorAll('.slide').forEach(s => s.classList.toggle('active', s === target));
    target.scrollTop = 0;
}
function goToSlide(id) { location.hash = id; }
window.addEventListener('hashchange', showSlide);
document.addEventListener('DOMContentLoaded', showSlide);

// ===== DATA MENU: [nama, harga dalam ribuan, isi paket] =====
const J = "Jus Jambu Merah/Semangka/Melon";
const LU = "Nasi + Lodeh + Urap + Lalapan + Sambal + ", T = "Nasi + Tempe + Tahu + Terong + Lalapan + Sambal Tempong + ";
const S = "Es Teh/Jeruk", N = "Nasi + Lalapan + Sambal + ", UR = "Nasi + Urap + Lalapan + Sambal + ";
const porsi = n => `${n} Porsi Nasi Putih/Tiwul + Urap + Lalapan + Sambal + Lodeh + ${n} Es Teh/Jeruk`;
// Format: [nama, harga dalam ribuan, isi paket]
const pages = [
 {title:"Panggang Utuh", groups:[["Paket",[
  ["Paket Ayam Panggang Utuh - Large",185,porsi(6)],["Paket Ayam Panggang Utuh - Medium",145,porsi(4)],["Paket Ayam Panggang Utuh - Small",130,porsi(4)],["Paket Bebek Panggang Utuh",150,porsi(4)]]],
  ["Non Paket (Urap + Lalap + Sambal)",[["Ayam Panggang Utuh - Large",125],["Ayam Panggang Utuh - Medium",100],["Ayam Panggang Utuh - Small",85],["Bebek Panggang Utuh",110]]]]},
 {title:"Menu Utama 1", list:"Ayam Kampung Goreng 1/4:22;Ayam Kampung Panggang 1/4:23;Ayam Kampung Goreng Tempong:23;Ayam Kampung Panggang Tempong:24;Ayam Kampung Saos Telur Asin:32;Ayam Ekonomis Panggang:15;Ayam Ekonomis Goreng:15;Ayam Ekonomis Sambal Tempong:17;Ayam Fillet Saos Telur Asin:25;Ayam Fillet Asam Manis:25;Lodho Ayam Kampung:25;Lodho Ayam Ekonomis:17;Bebek Panggang:32;Bebek Goreng:30;Bebek Saos Telur Asin:40;Bebek Goreng Sambal Tempong:32;Bebek Panggang Sambal Tempong:32;Iga Endulita:35;Telur Kriwul:6"},
 {title:"Menu Utama 2", list:"Ikan Benggol Goreng:20;Ikan Benggol Panggang:23;Ikan Benggol Goreng Sambal Tempong:23;Ikan Benggol Panggang Sambal Tempong:23;Nila Goreng:21;Nila Panggang:23;Nila Goreng Sambal Tempong:23;Nila Panggang Sambal Tempong:23;Nila Saos Telur Asin:32;Lele Goreng:15;Lele Panggang:17;Gurami Goreng:50;Gurami Panggang:60;Gurami Saos Telur Asin:70;Gurami Asam Manis:70;Udang Goreng:15;Udang Panggang:15;Udang Telur Asin:60;Udang Asam Manis:60"},
 {title:"Paket Single 1", groups:[["",[
  ["Paket Ayam Kampung Goreng 1/4 Sambal Tempong",33,T+S],["Paket Ayam Kampung Panggang Sambal Tempong",34,"Nasi + Lodeh + Urap + Lalapan + Sambal Tempong + "+S],["Paket Ayam Kampung Goreng 1/4",32,LU+S],["Paket Ayam Kampung Panggang 1/4",33,LU+S],["Paket Ayam Ekonomis Goreng / Bakar",24,UR+S],["Paket Ayam Ekonomis Sambal Tempong",24,T+S],["Paket Bebek Goreng",40,LU+S]]]]},
 {title:"Paket Single 2", groups:[["",[
  ["Paket Bebek Panggang",42,LU+S],["Paket Bebek Telur Asin",44,N+S],["Paket Bebek Goreng Sambal Tempong",41,T+S],["Paket Ayam Kampung Telur Asin",41,N+S],["Paket Nila Goreng",29,LU+S],["Paket Nila Bakar",32,LU+S],["Paket Ayam Fillet Saus Telur Asin",34,N+S]]]]},
 {title:"Paket Single 3", groups:[["",[["Paket Nila Telur Asin",41,N+S],["Paket Nila Goreng Sambal Tempong",32,T+S],["Paket Nila Bakar Sambal Tempong",32,UR+S]]]]}
];
[["Ayam Kampung",[38,37,47,38,39]],["Bebek",[47,45,55,47,47]],["Nila",[47,45,55,47,47]]].forEach(([x,h],i)=>{
 const nm = x==="Nila" ? ["Bakar","Goreng","Telur Asin","Goreng Sambal Tempong","Panggang Sambal Tempong"] : ["Panggang","Goreng","Saus Telur Asin","Goreng Sambal Tempong","Panggang Sambal Tempong"];
 const isi = [LU, LU, N, T, "Nasi + Lodeh + Urap + Lalapan + Sambal Tempong + "];
 pages.push({title:`Paket Premium ${i+1}`, groups:[["",nm.map((n,k)=>[`Paket ${x} ${n}`,h[k],isi[k]+J])]]});
});
pages.push(
 {title:"Paket Premium 4", groups:[["",[["Paket Ikan Benggol Bakar",38,UR+J],["Paket Ikan Benggol Goreng",35,UR+J],["Paket Ikan Benggol Goreng Sambal Tempong",37,T+J]]]]},
 {title:"Nasi Goreng, Mie & Snack", groups:[["Nasi Goreng & Mie Ndhe'lik",[
  ["Mie Goreng Ndhe'lik Ori",15,"Mie, Sayur, Telur"],["Mie Goreng Ndhe'lik Spesial",20,"Mie, Telur, Sayur, Ayam, Sosis, Bakso"],["Mie Kuah Ndhe'lik Ori",15],["Mie Kuah Ndhe'lik Spesial",20],["Nasi Goreng Ori",15,"Sayur, Telur"],["Nasi Goreng Spesial",18,"Telur, Ayam, Sayur, Sosis, Bakso"]]],
  ["Snack","Pisang Coklat:10;Pisang Goreng:10;Onion Ring:10;Cireng Ori Sambal Rujak:10;Tanping Original:10;Tanping Isi Abon:15;Tanping Isi Sosis:15;Mix Platter:15;Kentang Goreng:10;Tempe Mendoan:7;Tahu Crispy:7;Nugget:10;Risol Mayo:12;Roti Maryam:8;Roti Maryam Coklat/Keju:10"]]},
 {title:"Sambal, Pendamping & Nasi", groups:[["Aneka Sambal","Sambal Tomat:3;Sambal Ijo:3;Sambal Tempong:3;Sambal Bawang:3"],["Menu Pendamping","Cha Kangkung:7;Cha Toge:7;Cha Daun Pepaya:7;Terong Sambal:7;Urapan:10;Tahu Tempe Penyet:10"],["Pilihan Nasi","Nasi Putih:5;Nasi Tiwul:5"]]},
 {title:"Minuman", groups:[["Varian Kopi","Kopi Hitam Cangkir Kecil:5;Kopi Hitam Cangkir Besar:7;Americano:10;Neslo (Nescafe + Milo):12;Kopi Susu:8;Kopi Latte:12;Kopi Cokot:7;Kopi Gelas Cantel:8"],["Aneka Minuman","Kelapa Muda:17;Es Teler Creamy:18;Es Matcha:15;Red Velvet:15;Soda Gembira:13;Naicha:7;Es Chao:6;Wedang Jahe:8;Kujaseruk (Minuman Rempah):8;Kunyit Asam:10;Milo:6;Jeruk:6;Teh:6;Air Mineral:6"]]},
 {title:"Aneka Jus", list:"Jus Tomat:12;Jus Wortel:12;Jus Nanas:12;Jus Nangka:12;Jus Semangka:12;Jus Melon:12;Jus Alpukat:12;Jus Jambu Merah:12;Jus Hidrasi (Semangka + Nanas):14;Jus Glowing (Tomat + Wortel):14;Jus Imunitas (Wortel + Nanas):14;Jus Antioksidan (Timun + Nanas):14;Jus Wortel + Timun + Nanas:15;Jus Wortel + Timun + Tomat:15;Jus Wortel + Semangka + Timun:15;Jus Nanas + Semangka + Tomat:15;Jus Nanas + Timun + Nipis:15"}
);

const NOMOR_WA = "6285602808948";

function formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
}

function row([nama, harga, isi]) {
    const pesan = encodeURIComponent('Halo Dapoer Ndhelik, saya mau pesan ' + nama);
    return `
        <li class="item">
            <div class="item-row">
                <span class="item-name">${nama}</span><span class="dots"></span>
                <span class="price">${formatRupiah(harga * 1000)}</span>
            </div>
            ${isi ? `<p class="desc">${isi}</p>` : ''}
            <a class="order" href="https://wa.me/${NOMOR_WA}?text=${pesan}" target="_blank" rel="noopener">Pesan</a>
        </li>`;
}

function sheet(page) {
    const groups = (page.groups || [["", page.list]]).map(([judul, isi]) => {
        const items = typeof isi === "string"
            ? isi.split(";").map(s => { const [n, h] = s.split(":"); return [n, +h]; })
            : isi;
        return `${judul ? `<h4 class="group-title">${judul}</h4>` : ''}<ul>${items.map(row).join("")}</ul>`;
    });
    return `<article class="sheet"><h3 class="sheet-title">${page.title}</h3>${groups.join("")}</article>`;
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
    const sheets = document.getElementById("sheets");
    sheets.innerHTML = pages.map(sheet).join("");
    document.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () =>
        sheets.children[+chip.dataset.to].scrollIntoView({ behavior: "smooth" })));
});

// ===== ANIMASI KLIK & PINDAH HALAMAN =====
document.addEventListener("click", e => {
    const el = e.target.closest("button, a");
    if (!el) return;
    el.classList.remove("ketuk");
    void el.offsetWidth; // ulangi animasi
    el.classList.add("ketuk");
    if (!e.clientX && !e.clientY) return; // klik lewat keyboard
    const riak = document.createElement("span");
    riak.className = "riak";
    riak.style.left = e.clientX + "px";
    riak.style.top = e.clientY + "px";
    document.body.appendChild(riak);
    setTimeout(() => riak.remove(), 600);
});
window.addEventListener("hashchange", () => {
    document.querySelector(".tirai")?.remove();
    const tirai = document.createElement("div");
    tirai.className = "tirai";
    document.body.appendChild(tirai);
    setTimeout(() => tirai.remove(), 650);
});