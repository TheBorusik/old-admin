import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AuthAdapterService, PermissionTree} from '../../../../_services/auth-adapter/auth-adapter.service';
import {FlatTreeControl} from '@angular/cdk/tree';
import {MatTreeFlatDataSource, MatTreeFlattener} from '@angular/material/tree';
import {AppService} from '../../../../_services/app/app.service';

interface FlatNode {
  Expandable: boolean;
  Name: string;
  Level: number;
}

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

  treeControl = new FlatTreeControl<PermissionTree>(
    node => node.Level, node => node.Expandable);

  treeFlattener = new MatTreeFlattener(
    this._transformer, node => node.Level, node => node.Expandable, node => node.PermissionTree);

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  message: string;

  constructor(public app: AppService, public authAdapter: AuthAdapterService) {
  }

  hasChild = (_: number, node: FlatNode) => node.Expandable;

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
}
