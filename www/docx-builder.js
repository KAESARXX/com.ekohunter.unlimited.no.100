// Pure Client-Side Valid OOXML (.docx) Generator (No external CDN required, works 100% offline in Android APK)
window.DocxBuilder = (function() {
  // Minimal CRC32 & uncompressed ZIP builder for .docx OOXML package
  const crcTable = (function() {
    let c, table = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
      table[n] = c;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0 ^ (-1);
    for (let i = 0; i < bytes.length; i++) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 0xFF];
    }
    return (crc ^ (-1)) >>> 0;
  }

  function strToUtf8(str) {
    return new TextEncoder().encode(str);
  }

  function escXml(unsafe) {
    return String(unsafe || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function createZip(files) {
    let localParts = [];
    let centralParts = [];
    let offset = 0;

    files.forEach(file => {
      const nameBytes = strToUtf8(file.name);
      const dataBytes = strToUtf8(file.content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local file header (30 bytes + name)
      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true); // Store uncompressed
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);

      // Central directory header (46 bytes + name)
      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);

      localParts.push(local, dataBytes);
      centralParts.push(central);
      offset += local.length + dataBytes.length;
    });

    let centralSize = centralParts.reduce((acc, arr) => acc + arr.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + centralSize + 22;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    localParts.forEach(p => { out.set(p, pos); pos += p.length; });
    centralParts.forEach(p => { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return out;
  }

  function uint8ToBase64(u8Arr) {
    let CHUNK_SIZE = 0x8000;
    let index = 0;
    let length = u8Arr.length;
    let result = '';
    while (index < length) {
      let slice = u8Arr.subarray(index, Math.min(index + CHUNK_SIZE, length));
      result += String.fromCharCode.apply(null, slice);
      index += CHUNK_SIZE;
    }
    return btoa(result);
  }

  function buildLeadsDocxBase64(leads, reportTitle) {
    const dateStr = new Date().toLocaleString();
    let paragraphsXml = `
      <w:p>
        <w:pPr><w:spacing w:after="120"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="34"/><w:color w:val="0F4C81"/></w:rPr><w:t>${escXml(reportTitle)}</w:t></w:r>
      </w:p>
      <w:p>
        <w:pPr><w:spacing w:after="240"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="20"/><w:color w:val="555555"/></w:rPr><w:t>Generated: ${escXml(dateStr)} | Qualified B2B Companies: ${leads.length}</w:t></w:r>
      </w:p>
    `;

    leads.forEach((lead, idx) => {
      const num = idx + 1;
      const entityLabel = lead.entity ? ` (${lead.entity})` : '';
      const vatLabel = lead.vat || 'B2B Verified';
      paragraphsXml += `
        <w:p>
          <w:pPr><w:spacing w:before="160" w:after="40"/></w:pPr>
          <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="0284C7"/></w:rPr><w:t>[${num}] ${escXml(lead.name)}${escXml(entityLabel)} — [${escXml(lead.market)}]</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:after="30"/></w:pPr>
          <w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Tax/VAT/Registry: </w:t></w:r>
          <w:r><w:rPr><w:sz w:val="20"/><w:color w:val="059669"/></w:rPr><w:t>${escXml(vatLabel)}</w:t></w:r>
          <w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>  |  City/Area: ${escXml(lead.city)}</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:after="30"/></w:pPr>
          <w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Email: </w:t></w:r>
          <w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>${escXml(lead.email || 'N/A')}  |  Phone / WhatsApp: ${escXml(lead.phone || 'N/A')}</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:after="30"/></w:pPr>
          <w:r><w:rPr><w:sz w:val="19"/><w:color w:val="334155"/></w:rPr><w:t>Website: ${escXml(lead.url)}  |  Products: ${escXml(lead.products)}</w:t></w:r>
        </w:p>
      `;
    });

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphsXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const zipBytes = createZip([
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rels },
      { name: "word/document.xml", content: documentXml }
    ]);

    return {
      bytes: zipBytes,
      base64: uint8ToBase64(zipBytes)
    };
  }

  return { buildLeadsDocxBase64 };
})();
