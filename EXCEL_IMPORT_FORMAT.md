# Excel Import Format for Students

## Required Columns

The Excel file should have the following columns (case-insensitive):

| Column Name   | Alternate Names       | Required | Format            | Example      |
| ------------- | --------------------- | -------- | ----------------- | ------------ |
| Name          | name                  | ✅ Yes   | Text              | Arjun Sharma |
| Roll Number   | roll_number, Roll     | ✅ Yes   | Text/Number       | MF001        |
| Date of Birth | date_of_birth, DOB    | ✅ Yes   | DD/MM/YYYY        | 15/06/2010   |
| Gender        | gender                | ❌ No    | male/female/other | male         |
| Contact       | contact_number, Phone | ❌ No    | Text/Number       | 9876543210   |

## Sample Excel Structure

```
| Name          | Roll Number | Date of Birth | Gender | Contact     |
|---------------|-------------|---------------|--------|-------------|
| Arjun Sharma  | MF001       | 15/06/2010   | male   | 9876543210  |
| Priya Patel   | MF002       | 22/09/2011   | female | 9876543211  |
| Rohan Kumar   | MF003       | 10/03/2010   | male   | 9876543212  |
```

## Notes

1. **Required Fields**: Name, Roll Number, and Date of Birth are mandatory. Rows missing these fields will be skipped.
2. **Date Format**: Date of Birth must be in DD/MM/YYYY format (e.g., 15/06/2010).
3. **Gender**: If not provided, defaults to "male". Accepted values: male, female, other.
4. **Age Calculation**: Age is automatically calculated from the Date of Birth.
5. **Contact**: Optional field for parent/guardian phone number.
6. **File Format**: Supports both .xls and .xlsx Excel formats.

## Import Process

1. Tap the **Import Excel** button in the class detail screen
2. Select your Excel file
3. The system will:
   - Parse the file
   - Validate each row
   - Calculate age from date of birth
   - Import valid students
4. You'll see a summary of successful and failed imports

## Error Handling

- Invalid rows are skipped with a count shown in the summary
- Common issues:
  - Missing required fields
  - Invalid date format
  - Duplicate roll numbers (database constraint)

## Tips

- Use the first row for column headers
- Ensure dates are formatted as text or date cells
- Remove any empty rows at the end of the file
- Test with a small file first (2-3 students)
