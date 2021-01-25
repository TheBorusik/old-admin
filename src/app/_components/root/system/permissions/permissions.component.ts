import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AuthAdapterService, Permission, PermissionCatalog, PermissionTree} from '../../../../_services/auth-adapter/auth-adapter.service';
import {NestedTreeControl} from '@angular/cdk/tree';
import {MatTreeFlattener} from '@angular/material/tree';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

// interface FlatNode {
//   Expandable: boolean;
//   Name: string;
//   Level: number;
// }

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})

export class PermissionsComponent implements OnInit, AfterViewInit {
  private _transformer = (node: PermissionTree, level: number) => {
    return {
      Expandable: !!node.PermissionTree && node.PermissionTree.length > 0,
      Level: level,
      Name: node.Name,
      Type: node.Type,
      CatalogId: node.CatalogId,
      Description: node.Description,
      PermissionId: node.PermissionId,
      PermissionSettings: node.PermissionSettings,
      StrId: node.StrId,
      PermissionTree: node.PermissionTree,
    } as PermissionTree;
  };

  treeControl = new NestedTreeControl<PermissionTree>(
    node => node.PermissionTree);

  treeFlattener = new MatTreeFlattener(
    this._transformer, node => node.Level, node => node.Expandable, node => node.PermissionTree);

  dataSource = new MatTableDataSource<PermissionTree>([]);

  message: string;

  constructor(public app: AppService, public authAdapter: AuthAdapterService) {
  }

  // hasChild = (_: number, node: FlatNode) => node.Expandable;
  hasChild = (_: number, node: PermissionTree) => !!node.PermissionTree && node.PermissionTree.length > 0;

  ngOnInit(): void {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'permissions';
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/permissions');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTree();
        clearInterval(interval);
      }
    }, 100);
  }

  getTree() {
    this.authAdapter.getPermissionTree().then(resolve => {
      this.authAdapter.PermissionTree = resolve;
      this.dataSource.data = this.authAdapter.PermissionTree;
    });
  }

  addCatalog(Catalog?: PermissionCatalog) {
    this.authAdapter.getId().then(CatalogId => {
      const dialog = this.app.dialogue('InputRequestTow', 'create_new_folder', 'Add new Catalog', 'Id ' + CatalogId, null,
        {InputOne: 'Name', InputTow: 'Description'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
          this.authAdapter.upsertCatalog(CatalogId, Name, Description, Catalog ? Catalog.CatalogId : null).then(() => {
            this.getTree();
          });
        }
      });
    });
  }

  addPermission(Catalog?: PermissionCatalog) {
    this.authAdapter.getId().then(PermissionId => {
      const dialog = this.app.dialogue('InputRequestTow', 'add_task', 'Add new Permission', 'Id ' + PermissionId, null,
        {InputOne: 'Name', InputTow: 'Description'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const StrId = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
          const PermissionSettings = {Type: 'Unknown'};
          this.authAdapter.upsertPermission(PermissionId, StrId, Name, Description, PermissionSettings, Catalog ? Catalog.CatalogId : null).then(() => {
            this.getTree();
          });
        }
      });
    });
  }

  deleteCatalog(Catalog: PermissionCatalog) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Catalog Id ' + Catalog.CatalogId + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.removeCatalog(Catalog.CatalogId).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
        });
      }
    });
  }

  deletePermission(Permission: Permission) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Permission Id ' + Permission.PermissionId + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.removeCatalog(Permission.PermissionId).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
        });
      }
    });
  }
}
