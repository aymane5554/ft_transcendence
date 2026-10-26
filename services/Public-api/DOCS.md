# PHARMINFO - Public API

*The PHARMINFO public API provides programmatic access to read and write PHARMINFO's data. You can get and interact with the data, and do things such as adding new products and seeing open pharmacies in real time.*

## All Resource Endpoints

### Medicaments

* **{ /api/products, GET }:** Get all registered medicaments' info in the PHARMINFO master database.
  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

* **{ /api/products/:id, GET }:** Get a specific registered medicament's info from the PHARMINFO master database.
  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

* **{ /api/products, POST }:** Add a new medicament to the PHARMINFO master database ***The product will be added as unverified and won't appear as trusted until an admin reviews it***.
  #### Body:
    - `name` (`string`): The name of the medicament `required`
    - `form` (`string`): The form of the medicament `required`
    - `dosage` (`string`): Dosage of the medicament `optional`
    - `category` (`string`): The category of the medicament `required`
    - `manufacturer` (`string`): The manufacturer of the medicament `required`
    - `ppm_price` (`number`): The price of the medicament `required`
    - `is_reimbursable` (`boolean`): If the medicament is reimbursable by insurance `optional`, `Default: false`
    - `amm_number` (`string`): Autorisation de Mise sur le Marché (the official registration number legally assigned to every pharmaceutical product) `required`
    - `base_remboursement` (`number`): Refund percentage `required (if is_reimbursable is true)`
    - `tableau` (`string`: `A | B | C`): Category of medications based on their toxicity and addiction risk `optional`

  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

### Open Pharmacies

* **{ /api/open-pharmacies, GET }:** Get all the open pharmacies at the time of the request.
  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

* **{ /api/open-pharmacies/city/:city, GET }:** Get all the open pharmacies in a specific city at the time of the request.
  #### Params:
    - `:city`: Filtering the open pharmacies by city 

  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

* **{ /api/open-pharmacies/region/:region, GET }:** Get all the open pharmacies in a specific region at the time of the request.
  #### Params:
    - `:region`: Filtering the open pharmacies by region 

  #### Queries:
    - `page`: `optional`, `Default: 1`
    - `limit`: `optional`, `Default: 15`

## Access Token

*All endpoints require an API token provided in the headers of the request. **(Contact administration to issue an access token for you.)***

### Headers
```json
{
  "token": "issued_token"
}
```