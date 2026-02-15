import React, { useState } from 'react';
import { AlertCircle, Eye, FileText, CheckCircle } from 'lucide-react';

export default function KeratitisManagementTool() {
  const [formData, setFormData] = useState({
    duration: '',
    previousMedication: '',
    previousMedicationDetails: '',
    contactLens: false,
    agriculturalTrauma: false,
    ulcerSize: '',
    limbusInvolvement: false,
    depth: '',
    perforation: false,
    endophthalmitis: false,
    scrapingResult: '',
    otherFindings: ''
  });

  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const analyzeCase = async () => {
    setLoading(true);
    setError(null);
    setRecommendation(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a clinical decision support system for microbial keratitis management. Analyze the following case and provide recommendations according to the protocol.

PROTOCOL:
High-Risk Criteria (requiring NEXT-DAY review by senior ophthalmologist):
- Ulcer size >6mm OR peripheral with limbus involvement
- Depth >50% stromal thickness OR thinning reaching Descemet's OR frank perforation
- Duration <2 days (very rapid onset)
- No resolution despite previous appropriate medications
- Associated endophthalmitis

Management by Scraping Results:
1. Bacterial: Fortified Cefazolin 5% + Ciprofloxacin 0.5% hourly around the clock
   - Review: 3 days (standard) OR next day (if high-risk)

2. Fungal: Natamycin 5% hourly around the clock
   - Review: 1 week (standard) OR next day (if high-risk)

3. Amoebic: PHMB 0.02% + Chlorhexidine 0.02% hourly around the clock
   - Review: 1 week (standard) OR next day (if high-risk)

4. No organism seen: Treat as bacterial
   - Review: NEXT DAY (regardless of other risk factors)

CASE DETAILS:
Duration of complaints: ${formData.duration} days
Previous medication: ${formData.previousMedication}
${formData.previousMedicationDetails ? `Previous medication details: ${formData.previousMedicationDetails}` : ''}
Contact lens use: ${formData.contactLens ? 'Yes' : 'No'}
Agricultural trauma: ${formData.agriculturalTrauma ? 'Yes' : 'No'}
Ulcer size: ${formData.ulcerSize} mm
Limbus involvement: ${formData.limbusInvolvement ? 'Yes' : 'No'}
Depth of penetration: ${formData.depth}% stromal depth
Perforation: ${formData.perforation ? 'Yes' : 'No'}
Associated endophthalmitis: ${formData.endophthalmitis ? 'Yes' : 'No'}
Corneal scraping result: ${formData.scrapingResult}
${formData.otherFindings ? `Other findings: ${formData.otherFindings}` : ''}

Provide your response ONLY in the following JSON format (no markdown, no preamble):
{
  "isHighRisk": true/false,
  "highRiskFactors": ["list of factors that make this high risk"],
  "treatment": "specific treatment regimen with medications and dosing",
  "reviewTiming": "when to review (e.g., 'Next day', '3 days', '1 week')",
  "rationale": "brief explanation of the recommendation",
  "additionalNotes": "any important clinical considerations"
}`
          }]
        })
      });

      const data = await response.json();
      const responseText = data.content
        .map(item => (item.type === "text" ? item.text : ""))
        .filter(Boolean)
        .join("\n");

      // Clean and parse JSON response
      const cleanedResponse = responseText.replace(/```json|```/g, "").trim();
      const parsedRecommendation = JSON.parse(cleanedResponse);
      
      setRecommendation(parsedRecommendation);
    } catch (err) {
      console.error("Error analyzing case:", err);
      setError("Failed to analyze case. Please check all inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      duration: '',
      previousMedication: '',
      previousMedicationDetails: '',
      contactLens: false,
      agriculturalTrauma: false,
      ulcerSize: '',
      limbusInvolvement: false,
      depth: '',
      perforation: false,
      endophthalmitis: false,
      scrapingResult: '',
      otherFindings: ''
    });
    setRecommendation(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Eye className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Microbial Keratitis Management</h1>
          </div>
          
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-800 font-semibold">Clinical Decision Support Tool</p>
                <p className="text-xs text-yellow-700 mt-1">This tool provides protocol-based recommendations. Always use clinical judgment and consult senior staff when needed.</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Patient History */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Patient History</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration of complaints (days)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., 3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Previous medication used?
                  </label>
                  <select
                    name="previousMedication"
                    value={formData.previousMedication}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Select...</option>
                    <option value="none">No previous medication</option>
                    <option value="yes-resolved">Yes, with some improvement</option>
                    <option value="yes-no-resolution">Yes, no resolution</option>
                  </select>
                </div>
              </div>
              
              {formData.previousMedication.startsWith('yes') && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Previous medication details
                  </label>
                  <input
                    type="text"
                    name="previousMedicationDetails"
                    value={formData.previousMedicationDetails}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., Moxifloxacin 0.5% for 2 days"
                  />
                </div>
              )}

              <div className="mt-4 space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="contactLens"
                    checked={formData.contactLens}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Contact lens use</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="agriculturalTrauma"
                    checked={formData.agriculturalTrauma}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Agricultural trauma</span>
                </label>
              </div>
            </div>

            {/* Clinical Examination */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Clinical Examination</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ulcer size (mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="ulcerSize"
                    value={formData.ulcerSize}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., 4.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Depth of penetration (% stromal depth)
                  </label>
                  <input
                    type="number"
                    name="depth"
                    value={formData.depth}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., 40"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="limbusInvolvement"
                    checked={formData.limbusInvolvement}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Limbus involvement (peripheral ulcer)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="perforation"
                    checked={formData.perforation}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Perforation present</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="endophthalmitis"
                    checked={formData.endophthalmitis}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Associated endophthalmitis</span>
                </label>
              </div>
            </div>

            {/* Laboratory Results */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Laboratory Results</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Corneal scraping result
                </label>
                <select
                  name="scrapingResult"
                  value={formData.scrapingResult}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select result...</option>
                  <option value="gram-positive">Gram-positive cocci/bacilli</option>
                  <option value="gram-negative">Gram-negative bacilli</option>
                  <option value="fungal-hyphae">Fungal elements (septate hyphae)</option>
                  <option value="fungal-yeast">Fungal elements (budding yeast)</option>
                  <option value="amoebic">Amoebic cysts seen</option>
                  <option value="no-organism">No organism seen</option>
                  <option value="pending">Pending culture results</option>
                </select>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Other findings (optional)
                </label>
                <textarea
                  name="otherFindings"
                  value={formData.otherFindings}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g., Hypopyon present, satellite lesions, etc."
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={analyzeCase}
                disabled={loading || !formData.duration || !formData.ulcerSize || !formData.depth || !formData.scrapingResult}
                className="flex-1 bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    Get Management Recommendation
                  </>
                )}
              </button>
              <button
                onClick={resetForm}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Recommendation */}
        {recommendation && (
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <h2 className="text-2xl font-bold text-gray-800">Management Recommendation</h2>
            </div>

            {recommendation.isHighRisk && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
                <div className="flex items-start">
                  <AlertCircle className="w-6 h-6 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-red-800 text-lg">HIGH-RISK CASE</p>
                    <p className="text-sm text-red-700 mt-1">This case requires senior ophthalmologist review</p>
                    {recommendation.highRiskFactors && recommendation.highRiskFactors.length > 0 && (
                      <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                        {recommendation.highRiskFactors.map((factor, idx) => (
                          <li key={idx}>{factor}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-indigo-900 mb-2">Treatment Regimen</h3>
                <p className="text-indigo-800">{recommendation.treatment}</p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Review Timing</h3>
                <p className="text-blue-800 text-lg font-bold">{recommendation.reviewTiming}</p>
              </div>

              {recommendation.rationale && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Rationale</h3>
                  <p className="text-gray-700">{recommendation.rationale}</p>
                </div>
              )}

              {recommendation.additionalNotes && (
                <div className="bg-amber-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-amber-900 mb-2">Additional Notes</h3>
                  <p className="text-amber-800">{recommendation.additionalNotes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
