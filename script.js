(() => {
  const form = document.querySelector('#bmi-form');
  const unitButtons = [...document.querySelectorAll('.unit-button')];
  const metricPanel = document.querySelector('#metric-panel');
  const imperialPanel = document.querySelector('#imperial-panel');
  const formError = document.querySelector('#form-error');
  const placeholder = document.querySelector('#result-placeholder');
  const resultContent = document.querySelector('#result-content');
  const bmiValue = document.querySelector('#bmi-value');
  const bmiCategory = document.querySelector('#bmi-category');
  const resultSummary = document.querySelector('#result-summary');
  const scaleMarker = document.querySelector('#scale-marker');
  const formula = document.querySelector('#formula');
  let unit = 'metric';

  const number = (id) => {
    const raw = document.querySelector(`#${id}`).value.trim();
    return raw === '' ? null : Number(raw);
  };

  const error = (message) => {
    formError.textContent = message;
    formError.hidden = false;
    resultContent.hidden = true;
    placeholder.hidden = false;
  };

  const clearError = () => {
    formError.textContent = '';
    formError.hidden = true;
  };

  const categoryFor = (bmi) => {
    if (bmi < 18.5) return { label: 'Underweight', description: 'Below the general adult healthy-weight range.' };
    if (bmi < 25) return { label: 'Healthy weight', description: 'Within the general adult healthy-weight range.' };
    if (bmi < 30) return { label: 'Overweight', description: 'Above the general adult healthy-weight range.' };
    return { label: 'Obese', description: 'Above the general adult healthy-weight range.' };
  };

  const getMeasurements = () => {
    if (unit === 'metric') {
      const kg = number('weight-kg');
      const cm = number('height-cm');
      if (kg === null || cm === null) return { error: 'Enter both your weight and height.' };
      if (!Number.isFinite(kg) || !Number.isFinite(cm) || kg <= 0 || cm <= 0) return { error: 'Enter weight and height as positive numbers.' };
      if (kg > 500 || cm < 50 || cm > 260) return { error: 'Check your measurements. Use weight up to 500 kg and height from 50 to 260 cm.' };
      return { kg, metres: cm / 100, display: `${kg} kg ÷ (${cm} cm ÷ 100)²` };
    }

    const stone = number('weight-st') ?? 0;
    const pounds = number('weight-lb') ?? 0;
    const feet = number('height-ft') ?? 0;
    const inches = number('height-in') ?? 0;
    const totalPounds = stone * 14 + pounds;
    const totalInches = feet * 12 + inches;
    if (totalPounds <= 0 || totalInches <= 0) return { error: 'Enter a weight and height greater than zero.' };
    if (stone < 0 || pounds < 0 || feet < 0 || inches < 0 || pounds >= 14 || inches >= 12 || totalPounds > 1100 || totalInches < 20 || totalInches > 102) {
      return { error: 'Check your measurements. Pounds and inches must be below 14 and 12 respectively.' };
    }
    const kg = totalPounds * 0.45359237;
    const metres = totalInches * 0.0254;
    return { kg, metres, display: `${totalPounds.toFixed(1)} lb ÷ (${totalInches.toFixed(1)} in × 0.0254)²` };
  };

  const renderResult = ({ kg, metres, display }) => {
    const bmi = kg / (metres * metres);
    const category = categoryFor(bmi);
    bmiValue.textContent = bmi.toFixed(1);
    bmiCategory.textContent = category.label;
    resultSummary.textContent = category.description;
    scaleMarker.style.left = `${Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100))}%`;
    scaleMarker.setAttribute('aria-label', `BMI ${bmi.toFixed(1)}`);
    formula.textContent = `Calculation: ${display} = ${bmi.toFixed(1)}`;
    placeholder.hidden = true;
    resultContent.hidden = false;
  };

  unitButtons.forEach((button) => {
    button.addEventListener('click', () => {
      unit = button.dataset.unit;
      unitButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      metricPanel.hidden = unit !== 'metric';
      imperialPanel.hidden = unit !== 'imperial';
      form.reset();
      clearError();
      resultContent.hidden = true;
      placeholder.hidden = false;
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearError();
    const measurements = getMeasurements();
    if (measurements.error) {
      error(measurements.error);
      return;
    }
    renderResult(measurements);
  });
})();
