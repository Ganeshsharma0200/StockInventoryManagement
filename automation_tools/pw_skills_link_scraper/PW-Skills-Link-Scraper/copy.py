(function () {
    let alreadyProcessed = false;

    async function shortenURL(longUrl) {
        try {
            const response = await fetch(`https://api.tinyurl.com/create`, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer lpJVvd33H0RKC1Re2EirQ9eJbLo2Li9cVeaEU5XR9P2nMi2dAQgNVX2xKLwf",  // 👈 Capital B
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    url: longUrl,
                    domain: "tinyurl.com"
                })
            });

            const data = await response.json();
            if (data?.data?.tiny_url) {
                return data.data.tiny_url;
            } else {
                console.log("❌ Error in shortening URL", data);
                return longUrl;
            }
        } catch (e) {
            console.log("❌ Network error:", e);
            return longUrl;
        }
    }

    async function handleKeyPress() {
        if (alreadyProcessed) return; // ✅ Already done once
        alreadyProcessed = true;

        const url = document.getElementById("pw-video-player")?.src || "iframe not found";
        if (url === "iframe not found") {
            alert("❌ Video URL not found.");
            return;
        }

        const shortUrl = await shortenURL(url);
        try {
            await navigator.clipboard.writeText(shortUrl);
            console.log("📋 Copied to clipboard:", shortUrl);
            alert(`✅ Short URL copied:\n${shortUrl}`);
        } catch (err) {
            console.warn("❗ Clipboard copy failed", err);
            alert(`🔗 Short URL:\n${shortUrl}\n⚠️ Clipboard copy failed.`);
        }

        // ⏳ Wait for 5 seconds then reset or finish
        setTimeout(() => {
            console.log("⏱️ Done. Ready for next use (if you want).");
            alreadyProcessed = false; // (Optional) Reset if you want to allow again later
        }, 5000);
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "k") {
            handleKeyPress();
        }
    });

    console.log("🟢 Press 'k' once to shorten and copy video URL.");
})();
