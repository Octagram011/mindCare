// Set your Gemini API key here
const API_KEY = import.meta.env.VITE_YOUR_GEMINI_API_KEY; // Replace with your actual API key

export const callGeminiAPI = async (prompt) => {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
};

export const parseGeminiResponse = (response) => {
  try {
    // Try to extract structured data from the response
    const lines = response.split('\n').filter(line => line.trim());
    
    let condition = 'General Assessment';
    let severity = 'general';
    let recommendations = [];
    
    // Look for condition
    const conditionLine = lines.find(line => 
      line.toLowerCase().includes('condition:') || 
      line.toLowerCase().includes('diagnosis:') ||
      line.toLowerCase().includes('assessment:')
    );
    if (conditionLine) {
      condition = conditionLine.split(':')[1]?.trim() || condition;
    }
    
    // Look for severity
    const severityLine = lines.find(line => 
      line.toLowerCase().includes('severity:') || 
      line.toLowerCase().includes('level:')
    );
    if (severityLine) {
      const severityText = severityLine.split(':')[1]?.trim().toLowerCase();
      if (severityText?.includes('mild') || severityText?.includes('low')) severity = 'mild';
      else if (severityText?.includes('moderate') || severityText?.includes('medium')) severity = 'moderate';
      else if (severityText?.includes('severe') || severityText?.includes('high') || severityText?.includes('critical')) severity = 'severe';
    }
    
    // Extract recommendations
    let inRecommendations = false;
    for (const line of lines) {
      if (line.toLowerCase().includes('recommendation') || line.toLowerCase().includes('suggest')) {
        inRecommendations = true;
        continue;
      }
      if (inRecommendations && (line.startsWith('-') || line.startsWith('•') || line.match(/^\d+\./))) {
        recommendations.push(line.replace(/^[-•\d.\s]+/, '').trim());
      }
    }
    
    // If no structured recommendations found, extract from general text
    if (recommendations.length === 0) {
      const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 10);
      recommendations = sentences.slice(-3).map(s => s.trim()).filter(s => s.length > 0);
    }
    
    return {
      condition,
      severity,
      recommendations: recommendations.slice(0, 5), // Limit to 5 recommendations
      fullResponse: response,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      condition: 'Analysis Complete',
      severity: 'general',
      recommendations: ['Please consult with a healthcare professional for proper evaluation'],
      fullResponse: response,
      timestamp: new Date().toISOString()
    };
  }
};

export const createMedicalPrompt = (inputData) => {
  return `
You are a medical AI assistant specialized in mental health screening and general medical analysis. You MUST ONLY respond to medical and health-related queries. If the input is not medical-related, respond with "I can only provide assistance with medical and health-related topics."

STRICT MEDICAL ANALYSIS ONLY - Analyze the following medical information:

Input: "${inputData}"

Please provide a structured medical assessment following this format:

Condition: [Provide preliminary assessment]
Severity: [Rate as: Mild, Moderate, or Severe]
Analysis: [Brief medical analysis based on symptoms/data]

Recommendations:
- [Medical recommendation 1]
- [Medical recommendation 2]
- [Medical recommendation 3]
- [Medical recommendation 4]
- [Medical recommendation 5]

Important Notes:
- This is a screening tool, not a diagnosis
- Professional medical consultation is recommended
- Emergency care should be sought if symptoms are severe

REMEMBER: Only respond to medical/health queries. Refuse all non-medical requests.
`;
};

export const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};