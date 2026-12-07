import { Icon } from "./Art.jsx";
import { ageLabel } from "../data.js";

// Age / sex / vaccine / neuter chips with captions (cat profile + request form)
export default function CatChips({ cat }) {
  const chips = [
    ["red", "cake", ageLabel(cat.ageMonths), "Age in months"],
    ["orange", cat.sex === "Female" ? "venus" : "mars", cat.sex, "Sex"],
    [
      "gold",
      "syringe",
      cat.vaccinated ? "Vaccinated" : "Not Vaccinated",
      "Vaccine Status",
    ],
    [
      "red",
      "neuter",
      cat.neutered ? "Neutered" : "Not Neutered",
      "Kapon Status",
    ],
  ];
  return (
    <div className="req__chips cat-chips">
      {chips.map(([color, icon, text, cap]) => (
        <div key={cap} className="chipcap">
          <span className={`tag tag--outline-${color}`}>
            <Icon name={icon} size={14} />
            {text}
          </span>
          <small>{cap}</small>
        </div>
      ))}
    </div>
  );
}
