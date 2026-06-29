import { useState } from "react";
import { Phone } from "lucide-react";

const PhoneInput = ({ formData, setFormData }) => {
  const [countryCode, setCountryCode] = useState("+91");

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);

    setFormData({
      ...formData,
      phone: digitsOnly,
    });
  };

  return (
    <div>
      <label className="text-gray-700 text-sm font-medium mb-1 block">
        Phone Number
      </label>

      <div className="flex rounded-xl overflow-hidden border-2 border-gray-200 focus-within:border-indigo-600">
        
        {/* Country code */}
        <select
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          className="bg-gray-50 px-3 text-sm font-semibold outline-none"
        >
          <option value="+91">🇮🇳 +91</option>
          <option value="+1">🇺🇸 +1</option>
          <option value="+44">🇬🇧 +44</option>
          <option value="+971">🇦🇪 +971</option>
          <option value="+61">🇦🇺 +61</option>
        </select>

        {/* Phone input */}
        <div className="relative flex-1">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            type="tel"
            value={formData.phone}
            onChange={handlePhoneChange}
            placeholder="9876543210"
            maxLength={10}
            className="w-full pl-10 pr-4 py-3 outline-none text-gray-800"
          />
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-1">
        Example: +91 9876543210
      </p>
    </div>
  );
};

export default PhoneInput;
