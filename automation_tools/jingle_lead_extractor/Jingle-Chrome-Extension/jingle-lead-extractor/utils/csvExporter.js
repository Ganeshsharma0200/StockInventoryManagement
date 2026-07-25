// CSV escaping is important because business names and email lists often contain commas.
export function escapeCSV(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function leadsToCSV(leads = []) {
  const header = ["Business Name", "Website", "Emails"].join(",");
  const rows = (Array.isArray(leads) ? leads : []).map((lead) => {
    const emails = Array.isArray(lead.emails) ? lead.emails.join(", ") : "";
    return [
      escapeCSV(lead.businessName || ""),
      escapeCSV(lead.website || ""),
      escapeCSV(emails)
    ].join(",");
  });

  return [header, ...rows].join("\r\n");
}

export function getCSVFilename() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `jingle_leads_${year}-${month}-${day}.csv`;
}

export async function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    if (globalThis.chrome?.downloads?.download) {
      await globalThis.chrome.downloads.download({
        url,
        filename,
        saveAs: true
      });
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
    }
  } catch (error) {
    throw new Error(error.message || "CSV download failed.");
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function exportLeadsToCSV(leads = []) {
  if (!Array.isArray(leads) || !leads.length) {
    throw new Error("No leads available to export.");
  }

  const csvContent = leadsToCSV(leads);
  const filename = getCSVFilename();
  await downloadCSV(csvContent, filename);

  return {
    success: true,
    filename,
    count: leads.length
  };
}
