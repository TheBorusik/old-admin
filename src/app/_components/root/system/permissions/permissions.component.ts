import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AuthAdapterService, Permission, PermissionCatalog, PermissionTree} from '../../../../_services/auth-adapter/auth-adapter.service';
import {NestedTreeControl} from '@angular/cdk/tree';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})

export class PermissionsComponent implements OnInit, AfterViewInit {
  treeControl = new NestedTreeControl<PermissionTree>(
    node => node.PermissionTree);
  dataSource = new MatTableDataSource<PermissionTree>([]);

  permissionIds = [];

  message: string;

  expandInterval;
  dragging: PermissionTree;
  dropped: PermissionTree;

  constructor(public app: AppService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'permissions';
  }

  hasChild = (_: number, node: PermissionTree) => !!node.PermissionTree && node.PermissionTree.length > 0;

  ngOnInit(): void {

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
      resolve.sort((a, b) => {
        if (a.Type > b.Type) {
          return 1;
        }
        if (a.Type < b.Type) {
          return -1;
        }
        if (a.CatalogId > b.CatalogId) {
          return 1;
        }
        if (a.CatalogId < b.CatalogId) {
          return -1;
        }
        if (a.PermissionId > b.PermissionId) {
          return 1;
        }
        if (a.PermissionId < b.PermissionId) {
          return -1;
        }
      });
      this.authAdapter.PermissionTree = resolve;
      this.treeControl = new NestedTreeControl<PermissionTree>(
        node => node.PermissionTree);
      this.dataSource = new MatTableDataSource<PermissionTree>(this.authAdapter.PermissionTree);
      this.treeControl.dataNodes = this.authAdapter.PermissionTree;
    });
  }

  addCatalog(Catalog?: PermissionTree) {
    this.authAdapter.getId().then(CatalogId => {
      const dialog = this.app.dialogue('InputRequestTow', 'create_new_folder', 'Add New Catalog', 'Id ' + CatalogId, null,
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

  editCatalog(Catalog: PermissionCatalog) {
    const dialog = this.app.dialogue('InputRequestTow', 'edit_note', 'Edit Catalog', 'Id ' + Catalog.CatalogId, null,
      {InputOne: 'Name', InputTow: 'Description'});
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.InputRequestTow.get('InputOne').setValue(Catalog.Name);
      dialog.componentInstance.InputRequestTow.get('InputTow').setValue(Catalog.Description);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
        const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
        this.authAdapter.upsertCatalog(Catalog.CatalogId, Name, Description, Catalog.ParentId).then(() => {
          this.getTree();
        });
      }
    });
  }

  addPermission(Catalog?: PermissionTree) {
    this.authAdapter.getId().then(PermissionId => {
      const dialog = this.app.dialogue('Permission', 'add_task', 'Add New Permission', 'Id ' + PermissionId, null, null);
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const StrId = dialog.componentInstance.Permission.get('Name').value;
          const Name = dialog.componentInstance.Permission.get('Name').value;
          const Description = dialog.componentInstance.Permission.get('Description').value;
          const PermissionSettings = {
            Type: dialog.componentInstance.Permission.get('Type').value,
            ConfirmationRequired: dialog.componentInstance.Permission.get('ConfirmationRequired').value
          };
          this.authAdapter.upsertPermission(PermissionId, StrId, Name, Description, PermissionSettings, Catalog ? Catalog.CatalogId : null).then(() => {
            const Permission = {
              PermissionId, StrId, Name, Description, PermissionSettings, CatalogId: Catalog.CatalogId,
              Type: 'Permission',
            } as PermissionTree;
            Catalog.PermissionTree.push(Permission);
            const data = this.dataSource.data;
            this.dataSource.data = null;
            this.dataSource.data = data;
          });
        }
      });
    });
  }

  editPermission(Permission: Permission) {
    const dialog = this.app.dialogue('Permission', 'edit_note', 'Edit Permission', 'Id ' + Permission.PermissionId, null, null);
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Permission.get('Name').setValue(Permission.Name);
      dialog.componentInstance.Permission.get('Description').setValue(Permission.Description);
      dialog.componentInstance.Permission.get('Type').setValue(Permission.PermissionSettings.Type);
      dialog.componentInstance.Permission.get('ConfirmationRequired').setValue(Permission.PermissionSettings.ConfirmationRequired);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const StrId = dialog.componentInstance.Permission.get('Name').value;
        const Name = dialog.componentInstance.Permission.get('Name').value;
        const Description = dialog.componentInstance.Permission.get('Description').value;
        const PermissionSettings = {
          Type: dialog.componentInstance.Permission.get('Type').value,
          ConfirmationRequired: dialog.componentInstance.Permission.get('ConfirmationRequired').value
        };
        this.authAdapter.upsertPermission(Permission.PermissionId, StrId, Name, Description, PermissionSettings, Permission.CatalogId).then(() => {
          Permission.StrId = StrId;
          Permission.Name = Name;
          Permission.Description = Description;
          Permission.PermissionSettings = PermissionSettings;
          const data = this.dataSource.data;
          this.dataSource.data = null;
          this.dataSource.data = data;
        });
      }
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
        });
      }
    });
  }

  deletePermission(Permission: Permission) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Permission Id ' + Permission.PermissionId + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.removePermission(Permission.PermissionId).then(resolve => {
          if (resolve === 'Success') {

            // const data = this.dataSource.data;
            // this.dataSource.data = null;
            // this.dataSource.data = data;
            this.getTree();
          }
        });
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    // this.treeControl.dataNodes.filter(d => d.Name.toLocaleLowerCase().indexOf(filterValue.toLocaleLowerCase()) > -1);
  }

  dragStart(node: PermissionTree) {
    const root = {
      CatalogId: null,
      Description: '',
      Name: 'ROOT',
      Type: 'Catalog'
    } as PermissionTree;
    this.authAdapter.PermissionTree.unshift(root);
    this.dataSource = new MatTableDataSource<PermissionTree>(this.authAdapter.PermissionTree);
    this.treeControl.dataNodes = this.authAdapter.PermissionTree;
    this.dragging = node;
  }

  dragEnd(node: PermissionTree) {
    this.authAdapter.PermissionTree.forEach((item, i) => {
      if (item.Name === 'ROOT') {
        this.authAdapter.PermissionTree.splice(i, 1);
      }
    });
    this.dataSource = new MatTableDataSource<PermissionTree>(this.authAdapter.PermissionTree);
    this.treeControl.dataNodes = this.authAdapter.PermissionTree;
    this.dragging = null;
    if (node && this.dropped) {
      if (node.Type === 'Catalog') {
        this.authAdapter.upsertCatalog(node.CatalogId, node.Name, node.Description, this.dropped.CatalogId).then(() => {
          this.getTree();
          this.dropped = null;
        });
      } else {
        this.authAdapter.upsertPermission(node.PermissionId, node.StrId, node.Name, node.Description,
          node.PermissionSettings, this.dropped.CatalogId).then(() => {
          this.getTree();
          this.dropped = null;
        });
      }
    }
  }

  dragHover(node: PermissionTree) {
    if (node.Type === 'Catalog' && node !== this.dropped) {
      if (this.dragging) {
        this.expandInterval = setTimeout(() => {
          this.treeControl.expand(node);
        }, 1000);
      }
      this.dropped = node;
    }
  }

  dragHoverEnd(node: PermissionTree) {
    clearTimeout(this.expandInterval);
    if (node.Type === 'Catalog') {
      this.dropped = null;
    }
  }
}
