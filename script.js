document.addEventListener('DOMContentLoaded', () => {
    const addItemBtn = document.getElementById('addItem');
    const container = document.getElementById('itemsContainer');
    const btnGenerate = document.getElementById('btnGenerate');
    const loader = document.getElementById('loader');
    const fileInput = document.getElementById('logoInput');
const fileNameDisplay = document.getElementById('file-name');

fileInput.addEventListener('change', function() {
    if (this.files && this.files.length > 0) {
        // Pega o nome do arquivo selecionado
        const fileName = this.files[0].name;
        fileNameDisplay.textContent = `Arquivo: ${fileName}`;
        fileNameDisplay.style.color = "#2563eb"; // Muda a cor para dar destaque
    } else {
        fileNameDisplay.textContent = "Clique para enviar a logo";
    }
});

    // Adicionar Linhas Dinamicamente
    addItemBtn.addEventListener('click', () => {
        const div = document.createElement('div');
        div.className = 'item-row grid grid-cols-12 gap-2 mb-3 items-end';
        div.innerHTML = `
            <div class="col-span-2 md:col-span-1"><input type="number" class="qty input-field" value="1"></div>
            <div class="col-span-6 md:col-span-7"><input type="text" class="desc input-field" placeholder="Descrição"></div>
            <div class="col-span-3 md:col-span-3"><input type="number" class="unit input-field" value="0.00" step="0.01"></div>
            <div class="col-span-1 text-right"><button type="button" onclick="this.parentElement.parentElement.remove()" class="text-red-500 font-bold">X</button></div>
        `;
        container.appendChild(div);
    });

    const formatCurrency = (val) => {
        return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    btnGenerate.addEventListener('click', async () => {
        // Mostra o loader imediatamente
        loader.classList.remove('hidden');

        const rows = document.querySelectorAll('.item-row');
        const pdfTableBody = document.getElementById('pdfTableBody');
        const discountVal = document.getElementById('discountInput').value;
        const logoInput = document.getElementById('logoInput');
        const pdfLogo = document.getElementById('pdfLogo');

        let subtotalGeral = 0;
        pdfTableBody.innerHTML = '';

        // Processamento dos itens
        rows.forEach(row => {
            const q = parseFloat(row.querySelector('.qty').value) || 0;
            const d = row.querySelector('.desc').value || 'Sem descrição';
            const u = parseFloat(row.querySelector('.unit').value) || 0;
            const totalLinha = q * u;
            subtotalGeral += totalLinha;

            pdfTableBody.innerHTML += `
                <tr>
                    <td>${q}</td>
                    <td>${d}</td>
                    <td class="text-right">${formatCurrency(u)}</td>
                    <td class="text-right font-bold">${formatCurrency(totalLinha)}</td>
                </tr>
            `;
        });

        // Cálculo de Desconto
        let descontoFinal = 0;
        if (discountVal.includes('%')) {
            const taxa = parseFloat(discountVal.replace('%', '')) || 0;
            descontoFinal = (subtotalGeral * taxa) / 100;
        } else {
            descontoFinal = parseFloat(discountVal) || 0;
        }

        const totalComDesconto = subtotalGeral - descontoFinal;

        // Preencher Resumo
        document.getElementById('resBruto').innerText = formatCurrency(subtotalGeral);
        document.getElementById('resDesconto').innerText = `- ${formatCurrency(descontoFinal)}`;
        document.getElementById('resTotal').innerText = formatCurrency(totalComDesconto);
        document.getElementById('resFooter').innerText = document.getElementById('empresaInfo').value;

        // Tratar Imagem e Disparar Geração
        if (logoInput.files && logoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                pdfLogo.src = e.target.result;
                pdfLogo.classList.remove('hidden');
                setTimeout(startPdfEngine, 500); // Pequeno delay para garantir render da imagem
            };
            reader.readAsDataURL(logoInput.files[0]);
        } else {
            pdfLogo.classList.add('hidden');
            startPdfEngine();
        }
    });

    function startPdfEngine() {
        const element = document.getElementById('pdfTemplate');
        element.classList.remove('hidden'); // Necessário estar visível (mas fora da tela) para o canvas capturar

        const opt = {
            margin: 0,
            filename: `orcamento_${Date.now()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2, 
                useCORS: true,
                scrollY: 0
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Captura apenas a div interna da página para evitar margens externas
        const content = element.querySelector('.pdf-page');

        html2pdf().set(opt).from(content).save().then(() => {
            element.classList.add('hidden');
            loader.classList.add('hidden');
        }).catch(err => {
            console.error("Erro:", err);
            loader.classList.add('hidden');
        });
    }
});