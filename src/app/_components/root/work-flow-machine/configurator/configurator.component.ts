import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {debounceTime, distinctUntilChanged, map, startWith} from 'rxjs/operators';
import {Observable} from 'rxjs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SelectionModel} from '@angular/cdk/collections';
import {MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {
  Process, ProcessAssembly,
  ProcessModel, ProcessModelInfo,
  ProcessTypes,
  ProcessVersion,
  StageData, StageModel,
  WfmService
} from '../../../../_services/wfm/wfm.service';
import {MatDialog} from "@angular/material/dialog";
import {ReleasesService} from "../../../../_services/releases/releases.service";
import {
  JsonEditorDialogComponent,
  JsonEditorDialogData
} from "../../crud/generic-editor/add-update-delete-dialog/json-editor-dialog/json-editor-dialog.component";
import {CommitDialogComponent} from "./process/commit-dialog/commit-dialog.component";
import {FlatTreeControl, NestedTreeControl} from "@angular/cdk/tree";
import {PermissionTree} from "../../../../_services/auth-adapter/auth-adapter.service";
import {MatTreeFlatDataSource, MatTreeFlattener} from "@angular/material/tree";
import {
  EditGlobalModelsDialogComponent,
  EditGlobalModelsDialogComponentData
} from "./process/edit-global-models-dialog/edit-global-models-dialog.component";
import {EditApiDialogComponent, EditApiDialogComponentData} from "./process/edit-api-dialog/edit-api-dialog.component";


export interface Catalog {
  Name: string,
  Contents: ProcessModel[],
  Catalogs: Catalog[]
}

export interface CatalogFlatNode {
  expandable: boolean;    // Можно ли развернуть узел
  Name: string;           // Имя узла
  level: number;          // Уровень вложенности (0 - корень)
  type: 'catalog';        // Тип узла (все узлы теперь каталоги)
  contents: ProcessModel[]; // Элементы контента этого узла
  catalog?: Catalog;      // Ссылка на оригинальный объект Catalog
}


@Component({
  selector: 'app-configurator',
  templateUrl: './configurator.component.html',
  styleUrls: ['./configurator.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ConfiguratorComponent implements OnInit {
  objectKeys = Object.keys;
  displayedColumns = ['Action', 'Name', 'TypeName', 'Edit'];

  dataSource: MatTableDataSource<ProcessModel>;

  expandedElement: Process | null;
  paginator: MatPaginator;
  paginatorPageIndex = 0;
  pageSize: number;
  search: FormGroup;
  message: string;
  PreviewProcesses = new Array<Process>();
  selection = new SelectionModel<ProcessModel>(true, []);
  Names: string[] = [];
  manualVersionControl: boolean;
  viewDisableVersion: boolean;
  showEditOnly: boolean;
  showUnrealised: boolean;
  /** When false (default), process names ending with "Test" are hidden in the tree. */
  includeTests = false;
  /** Current text filter for the process tree (kept for re-apply when toggles change). */
  treeSearchText = '';

  filteredProcessName: Observable<ProcessModel[]>;

  displayedColumns2: string[] = ['action', 'name', 'typeName', 'badges', 'api', 'edit'];

  actionColors: { key: string };
  treeControl: FlatTreeControl<CatalogFlatNode>;
  dataSource2: MatTreeFlatDataSource<Catalog, CatalogFlatNode>;


  private _transformer = (node: Catalog, level: number): CatalogFlatNode => {
    return {
      expandable: this._isExpandable(node),
      Name: node.Name,
      level: level,
      type: 'catalog',
      contents: node.Contents || [],
      catalog: node
    };
  };

  private _treeFlattener = new MatTreeFlattener(
    this._transformer,
    node => node.level,
    node => node.expandable,
    node => this._getChildren(node)
  )
  private originalData: Catalog[] = [];


  // Основной метод фильтрации
  private infoGroup: FormGroup;

  private isTestProcessName(name: string): boolean {
    return typeof name === 'string' && name.endsWith('Test');
  }

  /** Removes processes whose Name ends with "Test" from a catalog tree (non-mutating). */
  private filterOutTestProcesses(catalogs: Catalog[]): Catalog[] {
    return catalogs
      .map(catalog => {
        const filteredContents = (catalog.Contents || []).filter(
          content => !this.isTestProcessName(content.Name)
        );
        const filteredCatalogs = this.filterOutTestProcesses(catalog.Catalogs || []);
        if (filteredContents.length === 0 && filteredCatalogs.length === 0) {
          return null;
        }
        return {
          ...catalog,
          Contents: filteredContents,
          Catalogs: filteredCatalogs
        };
      })
      .filter((c): c is Catalog => c !== null);
  }

  private applyTestFilterToCatalogs(catalogs: Catalog[]): Catalog[] {
    if (!catalogs?.length) {
      return [];
    }
    if (this.includeTests) {
      return catalogs;
    }
    return this.filterOutTestProcesses(catalogs);
  }

  onIncludeTestsChange(): void {
    this.applyFilter2(this.treeSearchText);
  }

  applyFilter2(filterText: string): void {

    const value: string[] = this.infoGroup.get('Model').value;
    const baseCatalogs = this.applyTestFilterToCatalogs(this.originalData);

    if (!filterText.trim() && value.length == 0) {
      this.dataSource2.data = baseCatalogs;
      this.treeControl.collapseAll();
      return;
    }

    const filteredData = this.filterCatalogs(baseCatalogs, filterText.toLowerCase());
    this.dataSource2.data = filteredData;

    // Автоматически раскрываем все узлы после фильтрации
    this.expandAllFilteredNodes();
  }

  // Рекурсивная фильтрация каталогов
  private filterCatalogs(catalogs: Catalog[], filterText: string): Catalog[] {
    return catalogs
      .map(catalog => this.filterSingleCatalog(catalog, filterText))
      .filter(catalog => catalog !== null) as Catalog[];
  }

  // Фильтрация одного каталога
  private filterSingleCatalog(catalog: Catalog, filterText: string): Catalog | null {
    // Фильтруем контент

    const infoModel: string[] = this.infoGroup.get('Model').value;

    const filteredContents = catalog.Contents.filter(content => {

        const textMatch = !filterText || content.Name.toLowerCase().includes(filterText);

        const infoMatch = infoModel.length === 0 || infoModel.every(x => content[x] === true);

        return textMatch && infoMatch
      }
    );

    // Рекурсивно фильтруем подкаталоги
    const filteredCatalogs = this.filterCatalogs(catalog.Catalogs, filterText);

    // Если есть подходящий контент или подкаталоги, возвращаем каталог
    if (filteredContents.length > 0 || filteredCatalogs.length > 0) {
      return {
        ...catalog,
        Contents: filteredContents,
        Catalogs: filteredCatalogs
      };
    }

    // // Проверяем, подходит ли сам каталог под текстовый фильтр
    // const catalogTextMatch = !filterText || catalog.Name.toLowerCase().includes(filterText);
    //
    // // Если сам каталог подходит под фильтр
    // if (catalogTextMatch) {
    //   return catalog;
    // }

    return null;
  }

  // Автоматическое раскрытие узлов после фильтрации
  private expandAllFilteredNodes(): void {
    // Даем время для обновления данных
    setTimeout(() => {
      const expandRecursive = (node: CatalogFlatNode) => {
        this.treeControl.expand(node);

        // Получаем дочерние узлы (они уже отфильтрованы)
        const children = this.getNodeChildren(node);
        children.forEach(child => expandRecursive(child));
      };

      // Начинаем с корневых узлов
      this.treeControl.dataNodes.forEach(node => {
        if (node.level === 0) {
          expandRecursive(node);
        }
      });
    }, 100);
  }

  // Получение дочерних узлов для текущего узла
  private getNodeChildren(node: CatalogFlatNode): CatalogFlatNode[] {
    const currentLevel = node.level;
    const result: CatalogFlatNode[] = [];

    // Ищем все узлы следующего уровня, которые идут после текущего узла
    const startIndex = this.treeControl.dataNodes.indexOf(node) + 1;

    for (let i = startIndex; i < this.treeControl.dataNodes.length; i++) {
      const currentNode = this.treeControl.dataNodes[i];

      // Если уровень стал меньше или равен - мы вышли из поддерева
      if (currentNode.level <= currentLevel) {
        break;
      }

      // Если уровень ровно на 1 больше - это непосредственный потомок
      if (currentNode.level === currentLevel + 1) {
        result.push(currentNode);
      }
    }

    return result;
  }


  private _isExpandable(node: Catalog): boolean {
    // Узел можно развернуть только если есть подкаталоги
    // Контент не должен быть разворачиваемым
    return node.Catalogs && node.Catalogs.length > 0;
  }

  private _getChildren(node: Catalog): Catalog[] {
    // Возвращаем ТОЛЬКО подкаталоги, не создаем узлы для контента
    // Это предотвращает бесконечную рекурсию
    return node.Catalogs || [];
  }

  hasChild = (_: number, node: CatalogFlatNode) => {
    return node.expandable;
  };

  // Проверяем, есть ли у узла контент для отображения
  hasContents(node: CatalogFlatNode): boolean {
    return node.contents && node.contents.length > 0;
  }

  // Проверяем, есть ли у узла подкаталоги
  hasSubcatalogs(node: CatalogFlatNode): boolean {
    return node.catalog?.Catalogs && node.catalog.Catalogs.length > 0;
  }

  getNodeContents(node: CatalogFlatNode): ProcessModel[] {
    return node.contents || [];
  }

  getNodeCatalogs(node: CatalogFlatNode): Catalog[] {
    return node.catalog?.Catalogs || [];
  }

  getActionColor(action: string): string {

    return this.actionColors[action];

  }

  getNodePadding(node: CatalogFlatNode): number {
    return node.level > 0 ? node.level * 24 + 16 : node.level * 24;
  }

  @ViewChild(MatAutocompleteTrigger, {static: false}) autocompleteTrigger: MatAutocompleteTrigger;

  constructor(public app: AppService, public releaseManger: ReleasesService, public wfm: WfmService, private formBuilder: FormBuilder, public dialog: MatDialog) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'configurator';
    this.app.getStorage('ConfiguratorPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.dataSource = new MatTableDataSource<ProcessModel>();

    this.treeControl = new FlatTreeControl<CatalogFlatNode>(
      node => node.level,
      node => node.expandable
    );


    this.infoGroup = this.formBuilder.group({
      Model: [[]],
    });

    this.infoGroup.get('Model').valueChanges.subscribe(() => {
      this.applyFilter2(this.treeSearchText);
    });


    this.dataSource2 = new MatTreeFlatDataSource(this.treeControl, this._treeFlattener);
  }

  // Преобразование модели в массив выбранных значений
  // private getSelectedValuesFromModel(model: any): string[] {
  //   return Object.keys(model).filter(key => model[key] === true);
  // }

  // Обновление модели из массива выбранных значений
  // private updateModelFromSelectedValues(selectedValues: string[]): void {
  //   // Сначала сбрасываем все значения в false
  //   Object.keys(this.infoModel).forEach(key => {
  //     this.infoModel[key] = false;
  //   });
  //
  //   // Затем устанавливаем true для выбранных значений
  //   selectedValues.forEach(value => {
  //     if (this.infoModel.hasOwnProperty(value)) {
  //       this.infoModel[value] = true;
  //     }
  //   });
  //
  //   // console.log('Updated model:', this.infoModel);
  // }


  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ConfiguratorPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }


  commitToBranch() {
    this.dialog.open(CommitDialogComponent, {});
  }

  editProcess(model: ProcessModel) {
    this.wfm.Process = model;
    this.wfm.getProcessAssembly(model.Name)
      .then(assembly => {
        this.wfm.ProcessConfigureName = assembly.Name
        this.wfm.ProcessConfigure.ProcessConfig = assembly
        this.app.navigate('/home/wfm/configurator', assembly.Name);
      })
      .catch(e => {
        this.wfm.loadProcessAssembly(model.TypeName).then(assembly => {
          this.wfm.ProcessConfigureName = assembly.Name
          this.wfm.ProcessConfigure.ProcessConfig = assembly
          this.app.navigate('/home/wfm/configurator', assembly.Name);
        });
      })
  }

  showEditApiDialog(model: ProcessModel) {
    const dialogRef = this.dialog.open(EditApiDialogComponent, {
      data: {
        ProcessName: model.Name,
        ProcessTypeName: model.TypeName
      } as EditApiDialogComponentData
    });
    dialogRef.afterClosed().subscribe(assembly => {
      // if (assembly) {
      //   this.upsertProcessAssembly(assembly.Name, assembly).finally(() => {
      //     this.app.navigate('/home/wfm/configurator', assembly.Name);
      //     this.lineCreate();
      //   });
      // }
    });
  }


  filterProcesses(filterValue: string) {
    this.treeSearchText = filterValue;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    this.applyFilter2(filterValue);
  }

  getOptionValue(option: any, props: Array<string>) {
    return props.map(x => option[x]).join(' : ');
  }

  filterOptions = (options, props, filter) => {
    if (!filter) {
      return options;
    }
    return options?.filter(x => props.some(p => x[p].toString().toLowerCase().includes(filter.toLowerCase()))
    );
  };


  ngOnInit(): void {
    this.search = this.formBuilder.group({
      ProcessName: [this.wfm.SearchValue],
      DataFilter: []
    });
    if (!this.wfm.ProcessConfigureName) {
      this.app.navigate('home/wfm/configurator');
    }
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.wfm.Branch = null;
        this.wfm.Process = null;

        this.getProcessesTree()

        clearInterval(interval);
      }
    }, 100);
  }

  getProcessesTree() {
    this.wfm.getProcessTree().then(result => {
      this.wfm.Branch = {Name: result.Branch};
      this.wfm.PROCESSES_DATA = result.ProcessModels;
      this.originalData = result.Catalogs;
      this.actionColors = result.ActionColors;
      this.applyFilter2(this.treeSearchText);

    })
  }

  // getProcesses = () => {
  //   this.wfm.getProcessModels().then(result => {
  //     this.wfm.Branch = {Name: result.Branch};
  //     this.wfm.PROCESSES_DATA = result.Models;
  //     this.dataSource.data = this.wfm.PROCESSES_DATA;
  //     this.originalData = result.Catalogs;
  //     this.dataSource2.data = this.originalData;
  //
  //   })
  // };
  dataUpdate = () => {
    this.filteredProcessName = this.search.get('ProcessName').valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value.Name),
        map(name => name ? this._ProcessName(name) : this.wfm.PROCESSES_DATA.slice())
      );

    this.search.get('ProcessName').valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(filterText => {
        this.applyFilter2(filterText || '');
      });

    this.applyFilter();

    this.app.getStorage('ConfiguratorPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    setTimeout(() => {
      if (this.paginator) {
        this.paginator.pageIndex = this.paginatorPageIndex;
        this.dataSource.paginator = this.paginator;
      }
    });
  };

  applyFilter() {
    this.wfm.SearchValue = this.search.get('ProcessName').value;

    if (this.wfm.SearchValue) {
      this.dataSource.filter = this.wfm.SearchValue.trim().toLowerCase();
    } else {
      this.dataSource.filter = '';
    }
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  };

  subProcessConfigure = Stage => {
    if (!this.wfm.ProcessConfigure.Locked) {
      this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
        if (hasChanges) {
          const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
            'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              this.goConfigure(Stage);
            }
          });
        } else {
          this.goConfigure(Stage);
        }
      });
    } else {
      this.goConfigure(Stage);
    }


    // if (!this.wfm.ProcessConfigure.Saved && !this.wfm.ProcessConfigure.Locked) {
    //   const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
    //     'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //   dialog.afterClosed().subscribe(() => {
    //     if (dialog.componentInstance.Submit) {
    //       this.goConfigure(Stage);
    //     }
    //   });
    // } else {
    //   this.goConfigure(Stage);
    // }
  };

  goConfigure = (Stage: StageModel) => {
    this.PreviewProcesses.push(this.wfm.ProcessConfigure);
    this.wfm.PreviewProcess = this.wfm.ProcessConfigure;
    this.wfm.PROCESSES_DATA.forEach(process => {
      if (process.Name === Stage.Properties["ProcessName"]) {
        if (this.wfm.ProcessConfigure.Name !== Stage.Properties["ProcessName"]) {
          this.wfm.lineRemove();
          this.wfm.getProcessAssembly(process.Name)
            .then(assembly => {
              this.wfm.Stage = null;
              this.wfm.ProcessConfigureName = assembly.Name
              this.app.navigate('/home/wfm/configurator', assembly.Name);
            })
            .catch(e => {
              this.wfm.loadProcessAssembly(process.TypeName).then(assembly => {
                this.wfm.Stage = null;
                this.wfm.ProcessConfigureName = assembly.Name
                this.app.navigate('/home/wfm/configurator', assembly.Name);
              });
            })
            .finally(() => {
              setTimeout(() => {
                this.wfm.lineCreate();
                if (this.wfm.ProcessList && this.wfm.ProcessConfigure.ProcessConfig.Startup) {
                  this.wfm.editStage(this.wfm.ProcessConfigure.ProcessConfig.Startup);
                }
              }, 100);
            })
        } else {
          this.app.say('accent', 'We are already in this process');
        }
      }
    });
  };

  getProcessConfiguration = (process: Process, version: ProcessVersion) => {
    this.wfm.getProcessConfiguration(process, version.Version).then(result => {
      const id = result.Name.replace(/\s/g, '') + '-' + version.Version;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + version.Version;
      this.app.navigate('/home/wfm/configurator', id);
    });
  };

  createProcess = (description?: string) => {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create New Process', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Description: [description, Validators.required],
      Type: [ProcessTypes.other, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: [ProcessTypes.api, ProcessTypes.lk, ProcessTypes.admin, ProcessTypes.other]
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
      ]];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.FormGroup.get('Name').value.replaceAll(' ', '');
        const Description = dialog.componentInstance.FormGroup.get('Description').value;
        const Type = dialog.componentInstance.FormGroup.get('Type').value;
        let canCreate = true;
        this.wfm.PROCESSES_DATA.forEach(item => {
          if (item.Name === Name) {
            canCreate = false;
          }
        });
        if (canCreate) {


          this.wfm.createNewProcessAssembly("PROCESS", Name)
            .then(({TypeName}) => {
              const newModel = {Name, TypeName, Action: null, Category: "PROCESS"};
              this.wfm.PROCESSES_DATA.push(newModel)

              this.wfm.createNewProcessAssembly("WEBDATA", TypeName + "WebData").then((_) => {
                this.editProcess(newModel)
              })

            })
            .catch(reject => {
              this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
            });

        }
      }
    });
  };

  createProcessVersion = (process: Process) => {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add New Version', 'New version');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const version = dialog.componentInstance.InputRequest;
        let canCreate = true;
        process.Versions.forEach(item => {
          if (item.Version === version) {
            canCreate = false;
          }
        });
        if (canCreate) {
          const newProcess = process;
          newProcess.Version = version;
          newProcess.Locked = false;
          newProcess.Enable = true;
          this.wfm.createProcessVersion(process.Name, version).then(resolve => {
            process.Versions.push(resolve);
            process.Versions.sort((a, b) => {
              if (a.Version > b.Version) {
                return -1;
              }
              if (a.Version < b.Version) {
                return 1;
              }
            });
            process.isEnabled = !!process.Versions.find(el => el.Enable === true);
            process.isDisabled = !!process.Versions.find(el => el.Enable === false);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
          });
        } else {
          this.createProcessVersion(process);
          this.app.say('warn', 'Version "' + version + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  };

  lockUnlockProcessVersion = (process: Process, version: ProcessVersion) => {
    if (version.Locked) {
      this.wfm.unlockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = false;
          process.Edited = !!process.Versions.find(el => el.Locked === false);
        }
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    } else {
      this.wfm.lockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = true;
          process.Edited = !!process.Versions.find(el => el.Locked === false);
        }
      });
    }
  };

  enableDisableProcessVersion = (process: Process, version: ProcessVersion, isEnable: boolean) => {
    const Enable = !isEnable;
    this.wfm.enableProcess(process.Name, version.Version, Enable).then(result => {
      if (result === 'Success') {
        version.Enable = Enable;
        process.isEnabled = !!process.Versions.find(el => el.Enable === true);
        process.isDisabled = !!process.Versions.find(el => el.Enable === false);
      }
    });
  };

  enableReleaseProcess = (process: Process) => {
    this.wfm.enableReleaseProcess(process.Name, !process.EnableRelease).then(result => {
      process.EnableRelease = result.Enable;
    });
  };

  setDefaultProcessVersion = (process: Process, version: ProcessVersion) => {
    if (version.IsDefault) {
      return;
    } else {
      this.wfm.setProcessDefaultVersion(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          process.Versions.forEach(item => {
            item.IsDefault = false;
          });
          version.IsDefault = true;
          process.DefaultVersion = version.Version;
        }
      });
    }
  };

  removeProcess = (processName: string) => {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Process "' + processName + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.removeProcess(processName).then(resolve => {
          if (resolve === 'Success') {
            this.wfm.PROCESSES_DATA.forEach((item, i) => {
              if (item.Name === processName) {
                if (this.selection.isSelected(item)) {
                  this.selection.toggle(item);
                }
                this.wfm.PROCESSES_DATA.splice(i, 1);
                this.selectProcess();
              }
            });
            this.dataUpdate();
          }
        }).catch(() => {
        });
      }
    });
  };

  isAllSelected = () => {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.filteredData.length;
    return numSelected === numRows;
  };

  masterToggle = () => {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    // this.selection.select(...this.dataSource.filteredData);
  };

  selectProcess = () => {
    this.Names = [];
    this.selection.selected.forEach(item => {
      this.Names.push(item.Name);
    });
  };

  createRelease = (Names?: string[]) => {
    this.wfm.GetReleases().then(Releases => {
      Releases.sort(((a, b) => Number(b.ReleaseName.slice(2)) - Number(a.ReleaseName.slice(2))));
      const dialog = this.app.dialogue('WfmRelease', 'new_releases',
        'Releases',
        null, null, {width: '40%', Names});
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Releases = Releases;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const IsPath = dialog.componentInstance.WfmRelease.get('IsPath').value;
          const ReleaseVersion = Number(dialog.componentInstance.WfmRelease.get('ReleaseVersion').value);
          this.wfm.CreateRelease(ReleaseVersion, IsPath, Names ? Names : []);
        }
      });
    });
  };

  view = (process: ProcessModel) => {
    this.paginatorPageIndex = this.paginator.pageIndex;
    // this.getProcessConfiguration(process);
  };

  new = (process: Process) => {
    this.wfm.getProcessConfiguration(process, process.DefaultVersion).then(ClonedVersion => {
      const newVersion = process.Versions.filter(item => (typeof +item.Version === 'number' && !isNaN(+item.Version))
      ).sort((a, b) => (+b.Version - +a.Version))[0].Version;
      this.wfm.createProcessVersion(process.Name, (+newVersion + 1).toString()).then(NewVersion => {
        process.Versions.unshift(NewVersion);
        process.Versions.sort((a, b) => Number(b.Version) - Number(a.Version));
        NewVersion.ProcessConfig = ClonedVersion.ProcessConfig;
        this.wfm.storeProcessVersion(NewVersion as unknown as Process).then(() => {
          this.app.say();
        }).catch();
        process.isEnabled = true;
        process.Edited = true;
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    });
  };

  confirm = (process: Process) => {
    // блокируем ручное управление версиями
    this.manualVersionControl = false;
    // находим все заблокированные версии
    const lockedVersions = process.Versions.filter(el => el.Locked === true);
    lockedVersions.forEach(item => {
      // если включена - выключаем
      if (item.Enable) {
        this.enableDisableProcessVersion(process, item, true);
      }
    });
    // находим новую версию по умолчанию
    const newDefaultVersion = process.Versions.find(el => el.Locked === false);
    // если выключена - включаем
    if (!newDefaultVersion.Enable) {
      this.enableDisableProcessVersion(process, newDefaultVersion, false);
    }
    // если не заблокирована - блокируем версию по умолчанию
    if (!newDefaultVersion.Locked) {
      this.lockUnlockProcessVersion(process, newDefaultVersion);
    }
    // устанавливаем версию по умолчанию
    this.setDefaultProcessVersion(process, newDefaultVersion);
    process.DefaultVersion = newDefaultVersion.Version;
    setTimeout(() => {
      // находим все не заблокированные версии
      const unlockedVersions = process.Versions.filter(el => el.Locked === false);
      unlockedVersions.forEach(item => {
        // блокируем
        this.lockUnlockProcessVersion(process, item);
        // если включена - выключаем
        if (item.Enable) {
          this.enableDisableProcessVersion(process, item, true);
        }
      });
      // скрываем все выключенные версии
      this.viewDisableVersion = false;
      // завершаем редактирование процесса
      process.Edited = false;
    }, 500);
  };

  edit = (process: ProcessModel) => {
    this.paginatorPageIndex = this.paginator.pageIndex;
    // this.getProcessConfiguration(process);
  };

  private _ProcessName(value): ProcessModel[] {
    const filterValue = value.toLowerCase();
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().includes(filterValue));
  }

  removeDraft(content) {

    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      `Вы действительно хотите удалить все изменения для процесса ${content.Name} ?`,null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.removeProcessAssemblyDraft(content.TypeName).then(_ => {
          this.getProcessesTree()
        })
      }
    });

  }
}
