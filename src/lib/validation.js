const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function required(errors, values, fields) {
  fields.forEach(([key, label]) => {
    const value = values[key];
    if (value === undefined || value === null || String(value).trim() === "") {
      errors[key] = `${label} is required`;
    }
  });
}

export function validateRecord(kind, values) {
  const errors = {};

  if (kind === "property") {
    required(errors, values, [
      ["name", "Property name"],
      ["address", "Street address"],
      ["city", "City"],
      ["type", "Property type"],
    ]);
    if (values.name && String(values.name).trim().length < 3) errors.name = "Use at least 3 characters";
  }

  if (kind === "unit") {
    required(errors, values, [
      ["propertyId", "Property"],
      ["unitNumber", "Unit number"],
      ["type", "Unit type"],
    ]);
    if (!Number(values.rent)) errors.rent = "Enter a monthly rent greater than zero";
    if (Number(values.area) < 0) errors.area = "Area cannot be negative";
    if (Number(values.bedrooms) < 0) errors.bedrooms = "Bedrooms cannot be negative";
  }

  if (kind === "tenant") {
    required(errors, values, [
      ["name", "Full name"],
      ["email", "Email"],
      ["propertyId", "Property"],
    ]);
    if (values.email && !EMAIL.test(values.email)) errors.email = "Enter a valid email address";
  }

  if (kind === "lease") {
    required(errors, values, [
      ["tenantId", "Tenant"],
      ["propertyId", "Property"],
      ["unitId", "Unit"],
      ["startDate", "Start date"],
      ["endDate", "End date"],
    ]);
    if (!Number(values.rent)) errors.rent = "Enter a monthly rent greater than zero";
    if (values.startDate && values.endDate && values.endDate <= values.startDate) {
      errors.endDate = "End date must be after the start date";
    }
    if (Number(values.deposit) < 0) errors.deposit = "Deposit cannot be negative";
  }

  if (kind === "payment") {
    required(errors, values, [
      ["leaseId", "Lease"],
      ["dueDate", "Due date"],
      ["method", "Payment method"],
    ]);
    if (!Number(values.amount)) errors.amount = "Enter the amount due";
    if (values.amountPaid === "" || values.amountPaid === undefined || values.amountPaid === null) {
      errors.amountPaid = "Enter the amount received (0 if unpaid)";
    } else if (Number(values.amountPaid) < 0) {
      errors.amountPaid = "Amount received cannot be negative";
    } else if (Number(values.amountPaid) > Number(values.amount)) {
      errors.amountPaid = "Received amount cannot exceed the amount due";
    }
  }

  if (kind === "expense") {
    required(errors, values, [
      ["propertyId", "Property"],
      ["category", "Category"],
      ["date", "Date"],
    ]);
    if (!Number(values.amount)) errors.amount = "Enter an amount greater than zero";
  }

  if (kind === "maintenance") {
    required(errors, values, [
      ["propertyId", "Property"],
      ["title", "Summary"],
      ["category", "Category"],
      ["priority", "Priority"],
      ["submittedDate", "Submitted date"],
    ]);
    if (values.dueDate && values.submittedDate && values.dueDate < values.submittedDate) {
      errors.dueDate = "Due date cannot be before the submission date";
    }
    if (Number(values.actualCost) < 0) errors.actualCost = "Actual cost cannot be negative";
  }

  if (kind === "team") {
    required(errors, values, [
      ["name", "Full name"],
      ["email", "Email"],
      ["role", "Role"],
      ["accessLevel", "Access level"],
    ]);
    if (values.email && !EMAIL.test(values.email)) errors.email = "Enter a valid email address";
  }

  if (kind === "document") {
    required(errors, values, [
      ["name", "Document name"],
      ["category", "Category"],
      ["propertyId", "Related property"],
      ["uploadDate", "Upload date"],
    ]);
    if (values.expiryDate && values.uploadDate && values.expiryDate < values.uploadDate) {
      errors.expiryDate = "Expiry date cannot be before the upload date";
    }
  }

  return errors;
}