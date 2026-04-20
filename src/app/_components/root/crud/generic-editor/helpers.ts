import {CrudModel, Property} from '../../../../_services/crud/crud.service';

export const sortProperties = (properties: Property[]): Property[] => {
  const numbers = properties.filter(x => ['long', 'long?', 'int', 'int?', 'decimal', 'decimal?', 'double', 'double?'].includes(x.Type));
  const strings = properties.filter(x => ['string'].includes(x.Type));
  const dates = properties.filter(x => ['DateTime', 'DateTime?'].includes(x.Type));
  const booleans = properties.filter(x => ['bool', 'bool?'].includes(x.Type));
  const objects = properties.filter(x => ['JObject', 'JArray'].includes(x.Type));
  return [...numbers, ...strings, ...dates, ...booleans, ...objects];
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

export const getCRUDProperties = (model: CrudModel): Property[] => {
  if (model?.Type == 'History') {
    if (model.Properties.every(x => x.Name != 'Name')) {
      return model.Properties.concat([{
        Name: 'Name',
        Type: 'string',
        IsRequired: true
      }]);
    } else {
      return model?.Properties;
    }
  } else {
    return model?.Properties;
  }
};
