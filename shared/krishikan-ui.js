(function (angular) {
  'use strict';
  var ui = angular.module('krishikan.ui', []);
  ui.component('kkButton', {
    bindings: { label: '@', tone: '@', disabled: '<', onClick: '&' },
    template: '<button type="button" class="kk-btn" ng-class="\'kk-\' + ($ctrl.tone || \'primary\')" ng-disabled="$ctrl.disabled" ng-click="$ctrl.onClick()">{{$ctrl.label}}</button>'
  });
  ui.component('kkPagination', {
    bindings: { page: '<', totalPages: '<', onChange: '&' },
    template: '<nav class="kk-actions" aria-label="Pagination"><button type="button" class="kk-btn kk-secondary" ng-disabled="$ctrl.page <= 1" ng-click="$ctrl.onChange({page:$ctrl.page-1})">Previous</button><span>Page {{$ctrl.page}} of {{$ctrl.totalPages}}</span><button type="button" class="kk-btn kk-secondary" ng-disabled="$ctrl.page >= $ctrl.totalPages" ng-click="$ctrl.onChange({page:$ctrl.page+1})">Next</button></nav>'
  });
  ui.component('kkAppShell', {
    bindings: { title: '@', role: '@', items: '<', active: '<', onNavigate: '&', onLogout: '&?' },
    transclude: true,
    controller: function () {
      this.collapsed = false;
      this.skip = function (event) {
        event.preventDefault();
        var main = event.currentTarget.parentElement.querySelector('main');
        main.focus();
        main.scrollIntoView({block: 'start'});
      };
      this.mobileOpen = false;
      this.select = function (item) {
        if (item.disabled) return;
        this.mobileOpen = false;
        this.onNavigate({ item: item });
      };
    },
    template: '<div class="kk-shell" ng-class="{\'kk-collapsed\':$ctrl.collapsed,\'kk-mobile-open\':$ctrl.mobileOpen}">' +
      '<a class="kk-skip" href="#kk-content" ng-click="$ctrl.skip($event)">Skip to content</a>' +
      '<header class="kk-header"><button class="kk-icon-btn kk-menu-toggle" type="button" aria-label="Toggle navigation" ng-click="$ctrl.mobileOpen=!$ctrl.mobileOpen">☰</button>' +
      '<button class="kk-icon-btn kk-desktop-toggle" type="button" aria-label="Toggle sidebar width" ng-click="$ctrl.collapsed=!$ctrl.collapsed">☰</button>' +
      '<strong class="kk-brand">Krishikan</strong><span class="kk-header-role">{{$ctrl.role}}</span></header>' +
      '<button class="kk-scrim" type="button" aria-label="Close navigation" ng-click="$ctrl.mobileOpen=false"></button>' +
      '<aside class="kk-sidebar"><nav aria-label="Application navigation"><button type="button" class="kk-nav-item" ng-repeat="item in $ctrl.items track by item.id" ng-class="{\'kk-active\':item.id===$ctrl.active}" ng-attr-aria-current="{{item.id===$ctrl.active ? \'page\' : undefined}}" ng-disabled="item.disabled" ng-click="$ctrl.select(item)" ng-attr-title="{{item.label}}"><span class="kk-nav-icon" aria-hidden="true">{{item.icon || \'•\'}}</span><span class="kk-nav-label">{{item.label}}</span></button></nav><button ng-if="$ctrl.onLogout" class="exit-demo" ng-click="$ctrl.onLogout()">Sign out</button></aside>' +
      '<main id="kk-content" class="kk-content" tabindex="-1"><div class="kk-shell-title" ng-if="$ctrl.title">{{$ctrl.title}}</div><div ng-transclude></div></main>' +
      '<nav class="kk-bottom-nav" ng-if="$ctrl.role!==\'Admin\'" aria-label="Mobile navigation"><button type="button" ng-repeat="item in $ctrl.items track by item.id" ng-class="{\'kk-active\':item.id===$ctrl.active}" ng-disabled="item.disabled" ng-click="$ctrl.select(item)"><span aria-hidden="true">{{item.icon || \'•\'}}</span><small>{{item.label}}</small></button></nav></div>'
  });
  ui.component('kkPageHeader', {
    bindings: { title: '@', subtitle: '@', back: '&?' },
    template: '<div class="kk-page-header"><button type="button" class="kk-link" ng-if="$ctrl.back" ng-click="$ctrl.back()">← Back</button><h1>{{$ctrl.title}}</h1><p ng-if="$ctrl.subtitle">{{$ctrl.subtitle}}</p></div>'
  });
  ui.component('kkStatusBadge', {
    bindings: { label: '@', tone: '@' },
    template: '<span class="kk-badge" ng-class="\'kk-tone-\' + ($ctrl.tone || \'info\')">{{$ctrl.label}}</span>'
  });
  ui.component('kkFeedback', {
    bindings: { title: '@', message: '@', tone: '@', retry: '&?' },
    template: '<div class="kk-feedback" ng-class="\'kk-tone-\' + ($ctrl.tone || \'info\')" role="status"><strong>{{$ctrl.title}}</strong><p>{{$ctrl.message}}</p><button type="button" class="kk-btn kk-secondary" ng-if="$ctrl.retry" ng-click="$ctrl.retry()">Try again</button></div>'
  });
  ui.component('kkFilterBar', {
    bindings: { onApply: '&', onReset: '&' }, transclude: true,
    template: '<form class="kk-filter" ng-submit="$ctrl.onApply()"><div class="kk-filter-fields" ng-transclude></div><button class="kk-btn kk-primary" type="submit">Apply</button><button class="kk-btn kk-secondary" type="button" ng-click="$ctrl.onReset()">Reset</button></form>'
  });
  ui.component('kkSelectField', {
    bindings: { label: '@', options: '<', value: '=', disabled: '<', required: '<', onChange: '&?' },
    template: '<label class="kk-field"><span>{{$ctrl.label}} <span ng-if="$ctrl.required">*</span></span><select ng-model="$ctrl.value" ng-disabled="$ctrl.disabled" ng-required="$ctrl.required" ng-options="o.id as o.label for o in $ctrl.options" ng-change="$ctrl.onChange && $ctrl.onChange({value:$ctrl.value})"><option value="">Select</option></select></label>'
  });
  ui.component('kkDataTable', {
    bindings: { columns: '<', rows: '<', onSelect: '&?' },
    template: '<div class="kk-table-scroll" tabindex="0" role="region" aria-label="Results table"><table class="kk-table"><thead><tr><th scope="col" ng-repeat="col in $ctrl.columns track by col.key">{{col.label}}</th><th scope="col" ng-if="$ctrl.onSelect">Action</th></tr></thead><tbody><tr ng-repeat="row in $ctrl.rows track by $index"><td ng-repeat="col in $ctrl.columns track by col.key">{{row[col.key]}}</td><td ng-if="$ctrl.onSelect"><button type="button" class="kk-link" ng-click="$ctrl.onSelect({row:row})">View</button></td></tr><tr ng-if="!$ctrl.rows.length"><td ng-attr-colspan="{{$ctrl.columns.length + ($ctrl.onSelect ? 1 : 0)}}">No results found.</td></tr></tbody></table></div>'
  });
  ui.component('kkConfirmDialog', {
    bindings: { title: '@', message: '@', onConfirm: '&', onCancel: '&' },
    controller: function ($element, $scope) {
      var ctrl = this;
      ctrl.$postLink = function () {
        var dialog = $element[0].querySelector('dialog');
        dialog.showModal();
        dialog.addEventListener('cancel', function (event) { event.preventDefault(); $scope.$apply(function () { ctrl.onCancel(); }); });
      };
    },
    template: '<dialog class="kk-dialog" aria-label="Confirmation"><h2>{{$ctrl.title}}</h2><p>{{$ctrl.message}}</p><div class="kk-actions"><button type="button" class="kk-btn kk-secondary" ng-click="$ctrl.onCancel()" autofocus>Cancel</button><button type="button" class="kk-btn kk-primary" ng-click="$ctrl.onConfirm()">Confirm</button></div></dialog>'
  });
  ui.component('kkDocumentField', {
    bindings: { label: '@', accept: '@', file: '=', maxBytes: '<' },
    controller: function ($element, $scope) {
      var ctrl = this, input;
      ctrl.$postLink = function () {
        input = $element[0].querySelector('input');
        input.addEventListener('change', function () {
          $scope.$apply(function () {
            var file = input.files[0];
            ctrl.error = file && ctrl.maxBytes && file.size > ctrl.maxBytes ? 'File exceeds the allowed size.' : '';
            ctrl.file = ctrl.error ? null : file || null;
            if (ctrl.error) input.value = '';
          });
        });
      };
      ctrl.clear = function () { ctrl.file = null; ctrl.error = ''; if (input) input.value = ''; };
    },
    template: '<div class="kk-field"><label>{{$ctrl.label}}<input type="file" ng-attr-accept="{{$ctrl.accept}}"></label><span ng-if="$ctrl.file">{{$ctrl.file.name}} <button class="kk-link" type="button" ng-click="$ctrl.clear()">Remove</button></span><span class="kk-error" role="alert" ng-if="$ctrl.error">{{$ctrl.error}}</span></div>'
  });
})(window.angular);
