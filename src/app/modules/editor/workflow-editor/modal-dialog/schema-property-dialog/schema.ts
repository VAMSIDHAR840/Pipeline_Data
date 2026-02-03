export const schemaTypes = {
    "string": {
        "string_column": {
            "type": "string",
            "format": [
                "email",
                "uri",
                "name",
                "address",
                "date",
                "date-time",
                "Current_data_time",
                "country",
                "city",
                "state"
            ],
            "pattern": "r'^[a-z]+$",
            "minLength": 1,
            "maxLength": 100,
            "enum": [
                "string1",
                "string2",
                "string3",
                "etc.."
            ],
            "weights": "list of weights"
        }
    },
    "number": {
        "number_column": {
            "type": "number",
            "minimum": 1,
            "maximum": 10,
            "exclusiveMinimum": 2,
            "exclusiveMaximum": 10,
            "multipleOf": 5
        }
    },
    "float": {
        "float_column": {
            "type": "float",
            "minimum": 1,
            "maximum": 10
        }
    },
    "boolean": {
        "Boolean_column": {
            "type": "boolean"
        }
    },
    "array": {
        "array_column": {
            "type": "array",
            "minItems": 1,
            "maxItems": 10
        }
    }
}

export const sampleSchema = {
    "$schema": "schema",
    "type": "object",
    "properties": {
        "number1": {
            "type": "number"
        },
        "number2": {
            "type": "number"
        },
        "number3": {
            "type": "number"
        },
        "Company": {
            "type": "string",
            "enum": [
                "NIKO RESOURCES LIMITED",
                "TCS",
                "Accenture",
                "ICICI Bank",
                "Cognizant",
                "HDFC Bank",
                "Infosys"
            ]
        },
        "Mobile Number": {
            "type": "string",
            "pattern": "^\\+?\\d{1,3}[-.\\s]?\\(?(\\d{1,3})\\)?[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,4}$"
        },
        "Email": {
            "type": "string",
            "format": "email"
        },
        "Lead Score": {
            "type": "number",
            "minimum": 0,
            "maximum": 10
        },
        "Average Time Per Visit": {
            "type": "number",
            "minimum": 1,
            "unique": true
        },
        "Created On": {
            "type": "string",
            "format": "date",
            "minimum": "2020-01-01",
            "maximum": "2023-01-01"
        },
        "Lead Conversion Date": {
            "type": "string",
            "format": "date",
            "start": "2020-01-01",
            "interval": 365,
            "occurence": 2
        },
        "State": {
            "type": "string",
            "format": "state"
        },
        "Country": {
            "type": "string",
            "format": "country"
        },
        "Names": {
            "type": "string",
            "format": "name"
        },
        "Address": {
            "type": "string",
            "format": "address"
        },
        "Datetime_value": {
            "type": "string",
            "format": "Current_datetime"
        },
        "Specialization": {
            "type": "string"
        }
    },
    "if": {
        "properties": {
            "number1": {
                "type": "number"
            },
            "number2": {
                "type": "number"
            }
        }
    },
    "then": {
        "properties": {
            "number1": {
                "maximum": {
                    "$data": "number2"
                }
            },
            "number3": {
                "calculation": {
                    "$eval": "data.number1 + data.number2 * 2"
                }
            }
        }
    }

}

export const sampleSchemaData = {
    "number1": 7,
    "number2": 10,
    "number3": 27,
    "Company": "TCS",
    "Mobile Number": "+1234567890",
    "Email": "example@email.com",
    "Lead Score": 8,
    "Average Time Per Visit": 5,
    "Created On": "2022-05-20",
    "Lead Conversion Date": "2022-12-15",
    "State": "California",
    "Country": "United States",
    "Names": "John Doe",
    "Address": "123 Main St, City",
    "Datetime_value": "2023-09-21T14:30:00",
    "Specialization": "IT Services"
}