import {CrudModel, Property} from '../../../../_services/crud/crud.service';


export const sortProperties = (properties: Property[]): Property[] => {
  const numbers = properties.filter(x => ['long', 'long?', 'int', 'int?'].includes(x.Type));
  const strings = properties.filter(x => ['string'].includes(x.Type));
  const dates = properties.filter(x => ['DateTime', 'DateTime?'].includes(x.Type));
  const booleans = properties.filter(x => ['bool', 'bool?'].includes(x.Type));
  const objects = properties.filter(x => ['JObject', 'JArray'].includes(x.Type));
  const sorted = [...numbers, ...strings, ...dates, ...booleans, ...objects];

  return sorted;
};

export const sortCrudModels = (a: CrudModel, b: CrudModel): number => {
  if (a.Name < b.Name) {
    return -1;
  }
  if (a.Name > b.Name) {
    return 1;
  }
  return 0;
};


