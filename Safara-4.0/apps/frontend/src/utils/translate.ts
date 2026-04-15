
export const translateText = async (text: string, targetLang: string) => {
  if (!text) return "";
  if (targetLang === "en") return text;

  try {
    const res = await fetch(
      "https://dhruva-api.bhashini.gov.in/services/inference/pipeline",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_BHASHINI_API_KEY}`,
        },
        body: JSON.stringify({
          pipelineTasks: [
            {
              taskType: "translation",
              config: {
                language: {
                  sourceLanguage: "en",
                  targetLanguage: targetLang,
                },
                serviceId: "ai4bharat/indictrans-v2-all-gpu--t4", // 🔥 REQUIRED
              },
            },
          ],
          inputData: {
            input: [{ source: text }],
          },
        }),
      }
    );

    const data = await res.json();

    console.log("Bhashini response:", data); // DEBUG

    return (
      data?.pipelineResponse?.[0]?.output?.[0]?.target ||
      text
    );
  } catch (error) {
    console.error("Translation failed:", error);
    return text;
  }
};