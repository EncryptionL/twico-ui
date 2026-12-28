# Changelog

All notable changes to Twico UI are documented here (newest first). This file is generated automatically on each release by [semantic-release](https://semantic-release.gitbook.io/) from [Conventional Commits](https://www.conventionalcommits.org/) — do not edit it by hand. The same notes appear on each [GitHub Release](https://github.com/EncryptionL/twico-ui/releases).

## [1.67.3](https://github.com/EncryptionL/twico-ui/compare/v1.67.2...v1.67.3) (2026-12-28)

### Bug Fixes

* **inputs:** RadioGroup and DateTimePicker describe the element that takes focus ([3b2b92d](https://github.com/EncryptionL/twico-ui/commit/3b2b92dfd445ef8bc6baa1de36ff9bc4656df220)), closes [#651](https://github.com/EncryptionL/twico-ui/issues/651)
* **inputs:** Rating asserts data-disabled on its read-only branch too ([1926a6d](https://github.com/EncryptionL/twico-ui/commit/1926a6ddd263bb7348cc2163a1b5db971f44dbfc))

## [1.67.2](https://github.com/EncryptionL/twico-ui/compare/v1.67.1...v1.67.2) (2026-12-28)

### Bug Fixes

* **components:** one attribute-ownership rule, enforced over the whole barrel ([0df4ae4](https://github.com/EncryptionL/twico-ui/commit/0df4ae426c43f6dda5533e8a2746452307e52e7d)), closes [#650](https://github.com/EncryptionL/twico-ui/issues/650) [#652](https://github.com/EncryptionL/twico-ui/issues/652) [#653](https://github.com/EncryptionL/twico-ui/issues/653)

## [1.67.1](https://github.com/EncryptionL/twico-ui/compare/v1.67.0...v1.67.1) (2026-12-24)

### Bug Fixes

* **inputs:** finish the aria contract across the form-control family ([5ac7cb0](https://github.com/EncryptionL/twico-ui/commit/5ac7cb05b75aa7651f8178b75ebf1b5d5c901be2)), closes [#646](https://github.com/EncryptionL/twico-ui/issues/646) [#647](https://github.com/EncryptionL/twico-ui/issues/647) [#648](https://github.com/EncryptionL/twico-ui/issues/648)

# [1.67.0](https://github.com/EncryptionL/twico-ui/compare/v1.66.2...v1.67.0) (2026-12-23)

### Bug Fixes

* **inputs:** a caller's aria-describedby replaced the hint link on Select and Combobox ([c8449ed](https://github.com/EncryptionL/twico-ui/commit/c8449ed1855536db9df2f7a80c724c82db0b0d79))
* **inputs:** RadioGroup overwrote its own hint link too, and a refused Select ran the caller's onClick ([8745517](https://github.com/EncryptionL/twico-ui/commit/8745517201f853886715f40429d14943593e2c14))

### Features

* **inputs:** focusableWhenDisabled reaches the last two form controls ([5277a2f](https://github.com/EncryptionL/twico-ui/commit/5277a2f305060478adf3a56eaeac194d4b1dabe8)), closes [#644](https://github.com/EncryptionL/twico-ui/issues/644)

## [1.66.2](https://github.com/EncryptionL/twico-ui/compare/v1.66.1...v1.66.2) (2026-12-23)

### Bug Fixes

* **inputs:** correct the shipped MultiSelect/RadioGroup prop contracts and two guards that could not fail ([1c31aa3](https://github.com/EncryptionL/twico-ui/commit/1c31aa3a1c4aaf28d47817aec3a70e8726ab83cd))
* **inputs:** soft-disabled Checkbox and Switch stop submitting; RadioGroup forwards the prop ([fa65541](https://github.com/EncryptionL/twico-ui/commit/fa655419a1a076304466911db4cf55f1aa5ef524)), closes [#641](https://github.com/EncryptionL/twico-ui/issues/641) [#642](https://github.com/EncryptionL/twico-ui/issues/642)

## [1.66.1](https://github.com/EncryptionL/twico-ui/compare/v1.66.0...v1.66.1) (2026-12-23)

### Bug Fixes

* **inputs:** a disabled Select, Combobox or MultiSelect no longer submits its value ([8666e25](https://github.com/EncryptionL/twico-ui/commit/8666e254080cc6a855a26d1faa180d2231eb011a)), closes [#639](https://github.com/EncryptionL/twico-ui/issues/639)

# [1.66.0](https://github.com/EncryptionL/twico-ui/compare/v1.65.0...v1.66.0) (2026-12-22)

### Bug Fixes

* **grid:** minChildWidth accepts null, and the maxChildWidth warnings fire correctly ([b31cac2](https://github.com/EncryptionL/twico-ui/commit/b31cac24b2dc9fdcb24e736d3244bdbcca39a09a))
* **multiselect:** the soft-disabled focus ring painted on a plain disabled field ([7aa8362](https://github.com/EncryptionL/twico-ui/commit/7aa83628a89959efe053d5161c90ed023105239d))

### Features

* **grid:** maxChildWidth bounds the tracks, so justifyContent can place them ([02898b2](https://github.com/EncryptionL/twico-ui/commit/02898b2e660d1d0ec1702a448a7bd3a795cdfa49)), closes [#637](https://github.com/EncryptionL/twico-ui/issues/637)
* **multiselect:** focusableWhenDisabled keeps F2 reachable on a disabled field ([c27e940](https://github.com/EncryptionL/twico-ui/commit/c27e940c490d0381b7fb9182fe9f2dac63ea207d)), closes [#636](https://github.com/EncryptionL/twico-ui/issues/636)

# [1.65.0](https://github.com/EncryptionL/twico-ui/compare/v1.64.0...v1.65.0) (2026-12-22)

### Bug Fixes

* **a11y:** the grid's own sweep missed the two cells it wrote up as a decision ([3f7cb53](https://github.com/EncryptionL/twico-ui/commit/3f7cb53fbd04d8c0a307247b9666666bea04f15e)), closes [#633](https://github.com/EncryptionL/twico-ui/issues/633)
* **accordion:** inset's own doc recommended the one thing that undoes it ([96418a5](https://github.com/EncryptionL/twico-ui/commit/96418a58b172d13e5983c11cdcfb894414b24ac3)), closes [#634](https://github.com/EncryptionL/twico-ui/issues/634)

### Features

* **multiselect:** F2 expands the +N more pill from the keyboard ([5264e97](https://github.com/EncryptionL/twico-ui/commit/5264e97d67d8f55735512d07c934435b42932aef)), closes [#632](https://github.com/EncryptionL/twico-ui/issues/632)

# [1.64.0](https://github.com/EncryptionL/twico-ui/compare/v1.63.0...v1.64.0) (2026-12-21)

### Bug Fixes

* **a11y:** the grid declared a column count its own empty-state cell exceeded ([96f12a3](https://github.com/EncryptionL/twico-ui/commit/96f12a3f2a27af29d2b9239138e7ab607bd777d2)), closes [#626](https://github.com/EncryptionL/twico-ui/issues/626)
* **a11y:** the grid's column count disagreed with its own colSpan ([ff4c93e](https://github.com/EncryptionL/twico-ui/commit/ff4c93e7dc75e4b1a166f2dd4b7d37fd0d3d1dc7)), closes [#626](https://github.com/EncryptionL/twico-ui/issues/626)
* **datatable:** an index-derived rowKey selected every row at once ([70a7549](https://github.com/EncryptionL/twico-ui/commit/70a7549963b1f45af6094df3fe11b91f7c145a65)), closes [#630](https://github.com/EncryptionL/twico-ui/issues/630)
* **icons:** the brand icons could not be imported without the optional peer ([584903c](https://github.com/EncryptionL/twico-ui/commit/584903cd465b8cad95d996541585b43fa3c6df62)), closes [#628](https://github.com/EncryptionL/twico-ui/issues/628)

### Features

* **icons:** reach the brand icons without the peer from every documented surface ([ff9eb1f](https://github.com/EncryptionL/twico-ui/commit/ff9eb1fac9ce85c4df43a813684d3d814f27a8d6)), closes [#628](https://github.com/EncryptionL/twico-ui/issues/628)

# [1.63.0](https://github.com/EncryptionL/twico-ui/compare/v1.62.0...v1.63.0) (2026-12-21)

### Bug Fixes

* **a11y:** the grid indexed only some of the rows it rendered - decided, and repaired ([061283f](https://github.com/EncryptionL/twico-ui/commit/061283f0ca9f8b5069c98bd296d7daf81af67fb1)), closes [#622](https://github.com/EncryptionL/twico-ui/issues/622)
* **a11y:** the grid's row-tree branch broke both the count and the index order ([bcc3c5d](https://github.com/EncryptionL/twico-ui/commit/bcc3c5d14bade527fca83d4dfb5d5804d39b3591))
* **multiselect:** the +N more pill is reachable by touch, not only by hover and AT ([b4afeda](https://github.com/EncryptionL/twico-ui/commit/b4afeda585ec2a43299c80b2ef23c83073ace0d4)), closes [#624](https://github.com/EncryptionL/twico-ui/issues/624)
* **multiselect:** the +N more pill stranded focus and stayed expanded ([55aa002](https://github.com/EncryptionL/twico-ui/commit/55aa002880835007386f92fcb6d3572eee9542b2))

### Features

* **accordion:** inset={false} for a ghost disclosure nested in a padded container ([6519054](https://github.com/EncryptionL/twico-ui/commit/6519054bc04a46b204377a88ae759c657858f04a)), closes [#625](https://github.com/EncryptionL/twico-ui/issues/625)

# [1.62.0](https://github.com/EncryptionL/twico-ui/compare/v1.61.0...v1.62.0) (2026-12-18)

### Bug Fixes

* **a11y:** aria-rowindex is the absolute row position in server mode too ([b59487b](https://github.com/EncryptionL/twico-ui/commit/b59487b5a2c781bc78f358306c8cd954ea85113c)), closes [#621](https://github.com/EncryptionL/twico-ui/issues/621)
* **a11y:** four ways aria-rowcount could still be wrong, one of them mine ([a2d1a15](https://github.com/EncryptionL/twico-ui/commit/a2d1a15418592d9fe78dd48d29539b69c48b0213))
* four defects an adversarial review found in the 609-614 commit ([7b1981e](https://github.com/EncryptionL/twico-ui/commit/7b1981e737c8259cebc6eefc93ac468b1f19cd1a))
* serverMode + pageSize={0} asked the server for ten rows ([3fe776d](https://github.com/EncryptionL/twico-ui/commit/3fe776dc471fc2ce2552c9570f1c44b97a428cc1)), closes [#620](https://github.com/EncryptionL/twico-ui/issues/620)
* three defects an adversarial review found in the 620 commit ([f600ddf](https://github.com/EncryptionL/twico-ui/commit/f600ddf0122c5c0d0ecd28e90c77447fbeaafbd0))

### Features

* density and chrome controls, a real pageSize={0}, and selects that never drop a value ([377fa72](https://github.com/EncryptionL/twico-ui/commit/377fa72cf698817e3fb0e324ac47d0fe3562e180)), closes [#609](https://github.com/EncryptionL/twico-ui/issues/609) [#610](https://github.com/EncryptionL/twico-ui/issues/610) [#611](https://github.com/EncryptionL/twico-ui/issues/611) [#612](https://github.com/EncryptionL/twico-ui/issues/612) [#613](https://github.com/EncryptionL/twico-ui/issues/613) [#614](https://github.com/EncryptionL/twico-ui/issues/614)

# [1.61.0](https://github.com/EncryptionL/twico-ui/compare/v1.60.0...v1.61.0) (2026-12-17)

### Features

* **fileupload:** the dropzone can fill its container, and the host can own the file list ([0b083ee](https://github.com/EncryptionL/twico-ui/commit/0b083ee6cf93dd76ca313c056a29df7c6932642f)), closes [#606](https://github.com/EncryptionL/twico-ui/issues/606) [#607](https://github.com/EncryptionL/twico-ui/issues/607)

# [1.60.0](https://github.com/EncryptionL/twico-ui/compare/v1.59.2...v1.60.0) (2026-12-15)

### Bug Fixes

* **datatable:** a group gets Or, and the width measurer learns the new labels ([49a80c1](https://github.com/EncryptionL/twico-ui/commit/49a80c14c504742269dc896b006b782d50e2331e))
* **datatable:** one filter no longer wraps its own actions onto a second line ([8bf5831](https://github.com/EncryptionL/twico-ui/commit/8bf5831b48a6fd2ca8bf988fd8beec233ab99f94)), closes [#289](https://github.com/EncryptionL/twico-ui/issues/289)
* **select:** a portaled menu is floored at the trigger width, not capped ([eeeee9b](https://github.com/EncryptionL/twico-ui/commit/eeeee9b5595117597702f7797651ce7f14791a53))

### Features

* **datatable:** bracketed filter groups, Except, and reorderable conditions ([6ca7627](https://github.com/EncryptionL/twico-ui/commit/6ca762775fdc1d6b39223ab6dfd3ea3afbe41881)), closes [#598](https://github.com/EncryptionL/twico-ui/issues/598) [#599](https://github.com/EncryptionL/twico-ui/issues/599) [#600](https://github.com/EncryptionL/twico-ui/issues/600) [#601](https://github.com/EncryptionL/twico-ui/issues/601)
* **datatable:** date filter type, blanks on number columns, and a sort escape hatch ([40d5ca5](https://github.com/EncryptionL/twico-ui/commit/40d5ca5ab576f282ec63c161d87c8208a5c62cee)), closes [#602](https://github.com/EncryptionL/twico-ui/issues/602) [#603](https://github.com/EncryptionL/twico-ui/issues/603) [#604](https://github.com/EncryptionL/twico-ui/issues/604)

## [1.59.2](https://github.com/EncryptionL/twico-ui/compare/v1.59.1...v1.59.2) (2026-12-14)

### Bug Fixes

* **datatable:** dropping a filter clause no longer changes the condition's meaning ([541b991](https://github.com/EncryptionL/twico-ui/commit/541b9910527c42ebb8241dd15834777499463995)), closes [#596](https://github.com/EncryptionL/twico-ui/issues/596)

## [1.59.1](https://github.com/EncryptionL/twico-ui/compare/v1.59.0...v1.59.1) (2026-12-14)

### Bug Fixes

* **datatable:** drop the unreachable filterLogic setter and say the callback is inert ([1b706d1](https://github.com/EncryptionL/twico-ui/commit/1b706d10cfad688521cf873c0d2b34b8974522f3))
* **docs:** give each docs snapshot the live version manifest, and correct the component count ([92a932b](https://github.com/EncryptionL/twico-ui/commit/92a932ba22836f8bd0d44f43344f0bcb0ebb78c2))

# [1.59.0](https://github.com/EncryptionL/twico-ui/compare/v1.58.0...v1.59.0) (2026-12-14)

### Features

* **datatable:** per-clause filter connective, explicit groupable:false ([bb0e36d](https://github.com/EncryptionL/twico-ui/commit/bb0e36de52e87cc4fb10f9ed190fe9bf8a0fc4c2)), closes [#592](https://github.com/EncryptionL/twico-ui/issues/592) [#593](https://github.com/EncryptionL/twico-ui/issues/593)

# [1.58.0](https://github.com/EncryptionL/twico-ui/compare/v1.57.0...v1.58.0) (2026-12-14)

### Features

* **datatable:** window inside a page, and reveal an unmounted active row ([ddcbe80](https://github.com/EncryptionL/twico-ui/commit/ddcbe80fc5b066c16c8ebfcb3a7dc578a4b51fab)), closes [#589](https://github.com/EncryptionL/twico-ui/issues/589) [#590](https://github.com/EncryptionL/twico-ui/issues/590)

# [1.57.0](https://github.com/EncryptionL/twico-ui/compare/v1.56.0...v1.57.0) (2026-12-09)

### Features

* **inputs:** add focusableWhenDisabled to Checkbox, Radio and Switch ([aa78872](https://github.com/EncryptionL/twico-ui/commit/aa78872ab12b94a2f2c1882e58fab6e964b81cb9)), closes [#582](https://github.com/EncryptionL/twico-ui/issues/582) [#582](https://github.com/EncryptionL/twico-ui/issues/582) [#585](https://github.com/EncryptionL/twico-ui/issues/585)

# [1.56.0](https://github.com/EncryptionL/twico-ui/compare/v1.55.0...v1.56.0) (2026-12-09)

### Bug Fixes

* close four defects an adversarial review found in the [#570](https://github.com/EncryptionL/twico-ui/issues/570)-[#583](https://github.com/EncryptionL/twico-ui/issues/583) work ([7033f1c](https://github.com/EncryptionL/twico-ui/commit/7033f1c306892b2a6492d87acbbd9637a54dad71))

### Features

* tree-drop context, polymorphic Badge/Tag, CardGrid selection guards, four resize fixes ([df3b1d9](https://github.com/EncryptionL/twico-ui/commit/df3b1d9dc873c560937d8056db654b6d96ed893d)), closes [#570](https://github.com/EncryptionL/twico-ui/issues/570) [#571](https://github.com/EncryptionL/twico-ui/issues/571) [#572](https://github.com/EncryptionL/twico-ui/issues/572) [#573](https://github.com/EncryptionL/twico-ui/issues/573) [#583](https://github.com/EncryptionL/twico-ui/issues/583) [#574](https://github.com/EncryptionL/twico-ui/issues/574) [#582](https://github.com/EncryptionL/twico-ui/issues/582)

# [1.55.0](https://github.com/EncryptionL/twico-ui/compare/v1.54.0...v1.55.0) (2026-11-26)

### Features

* **datatable:** heightMax + onHeightResize, and seven resize follow-ups ([69a3471](https://github.com/EncryptionL/twico-ui/commit/69a34710741fbf8d28b88a5732ee109b4e3e7af5)), closes [#562](https://github.com/EncryptionL/twico-ui/issues/562) [#563](https://github.com/EncryptionL/twico-ui/issues/563) [#564](https://github.com/EncryptionL/twico-ui/issues/564) [#565](https://github.com/EncryptionL/twico-ui/issues/565) [#566](https://github.com/EncryptionL/twico-ui/issues/566) [#567](https://github.com/EncryptionL/twico-ui/issues/567) [#568](https://github.com/EncryptionL/twico-ui/issues/568) [#564](https://github.com/EncryptionL/twico-ui/issues/564) [#562](https://github.com/EncryptionL/twico-ui/issues/562) [#563](https://github.com/EncryptionL/twico-ui/issues/563) [#564](https://github.com/EncryptionL/twico-ui/issues/564) [#565](https://github.com/EncryptionL/twico-ui/issues/565) [#566](https://github.com/EncryptionL/twico-ui/issues/566) [#567](https://github.com/EncryptionL/twico-ui/issues/567) [#568](https://github.com/EncryptionL/twico-ui/issues/568)

# [1.54.0](https://github.com/EncryptionL/twico-ui/compare/v1.53.1...v1.54.0) (2026-11-23)

### Bug Fixes

* close the review findings on the row resizer, the grid height and provider defaults ([7c86e95](https://github.com/EncryptionL/twico-ui/commit/7c86e951f8cab595093b8589d419b9a8cff7b545)), closes [#557](https://github.com/EncryptionL/twico-ui/issues/557) [#554](https://github.com/EncryptionL/twico-ui/issues/554) [#558](https://github.com/EncryptionL/twico-ui/issues/558)
* **difftable:** drop the last inline font-family [#551](https://github.com/EncryptionL/twico-ui/issues/551) left behind ([3ac72ed](https://github.com/EncryptionL/twico-ui/commit/3ac72ed9645dd3c3c172bb170d171bb78007fd56)), closes [#555](https://github.com/EncryptionL/twico-ui/issues/555)

### Features

* repair the Datatable row resizer, add heightResize, add provider defaults ([be16605](https://github.com/EncryptionL/twico-ui/commit/be166056f9f666883cc3c0fd25882874944ef7e3)), closes [#556](https://github.com/EncryptionL/twico-ui/issues/556) [#557](https://github.com/EncryptionL/twico-ui/issues/557) [#558](https://github.com/EncryptionL/twico-ui/issues/558) [#559](https://github.com/EncryptionL/twico-ui/issues/559) [#554](https://github.com/EncryptionL/twico-ui/issues/554) [#554](https://github.com/EncryptionL/twico-ui/issues/554) [#556](https://github.com/EncryptionL/twico-ui/issues/556) [#557](https://github.com/EncryptionL/twico-ui/issues/557) [#558](https://github.com/EncryptionL/twico-ui/issues/558) [#559](https://github.com/EncryptionL/twico-ui/issues/559)

## [1.53.1](https://github.com/EncryptionL/twico-ui/compare/v1.53.0...v1.53.1) (2026-11-23)

### Bug Fixes

* **styles:** stop 59 components re-declaring a font base.css already supplies ([b5665c5](https://github.com/EncryptionL/twico-ui/commit/b5665c54567e4a832e4a52fb09b288b914feb8a7)), closes [#551](https://github.com/EncryptionL/twico-ui/issues/551)

# [1.53.0](https://github.com/EncryptionL/twico-ui/compare/v1.52.0...v1.53.0) (2026-11-20)

### Features

* **typography:** finish moving Text's and Heading's base styles off the style attribute ([dae8143](https://github.com/EncryptionL/twico-ui/commit/dae8143a1743275a1698d7fa639228522bd325a8)), closes [#547](https://github.com/EncryptionL/twico-ui/issues/547) [#549](https://github.com/EncryptionL/twico-ui/issues/549)

# [1.52.0](https://github.com/EncryptionL/twico-ui/compare/v1.51.2...v1.52.0) (2026-11-20)

### Bug Fixes

* **build:** exclude the new styles.min.css entrypoint from the types check ([796cace](https://github.com/EncryptionL/twico-ui/commit/796cace99db8fd776947611b4f7bb7c8215e5d15)), closes [#539](https://github.com/EncryptionL/twico-ui/issues/539)
* **inputs:** give a fragment cell's non-field children a floor, a lane and a band ([6016cab](https://github.com/EncryptionL/twico-ui/commit/6016cab59aac95daceb43452b11987bbcf9ca9bf)), closes [#536](https://github.com/EncryptionL/twico-ui/issues/536) [#530](https://github.com/EncryptionL/twico-ui/issues/530) [#537](https://github.com/EncryptionL/twico-ui/issues/537) [#538](https://github.com/EncryptionL/twico-ui/issues/538) [#527](https://github.com/EncryptionL/twico-ui/issues/527) [#533](https://github.com/EncryptionL/twico-ui/issues/533) [#533](https://github.com/EncryptionL/twico-ui/issues/533) [#543](https://github.com/EncryptionL/twico-ui/issues/543) [#536](https://github.com/EncryptionL/twico-ui/issues/536) [#536](https://github.com/EncryptionL/twico-ui/issues/536) [#538](https://github.com/EncryptionL/twico-ui/issues/538) [#538](https://github.com/EncryptionL/twico-ui/issues/538) [#537](https://github.com/EncryptionL/twico-ui/issues/537) [530-#533](https://github.com/530-/issues/533) [#536](https://github.com/EncryptionL/twico-ui/issues/536) [#537](https://github.com/EncryptionL/twico-ui/issues/537) [#538](https://github.com/EncryptionL/twico-ui/issues/538)
* **typography:** move Text's and Heading's margin reset out of the inline style object ([9111c93](https://github.com/EncryptionL/twico-ui/commit/9111c9310f887f63ed9f2915d51a3d7132b2f4bf)), closes [#543](https://github.com/EncryptionL/twico-ui/issues/543) [#531](https://github.com/EncryptionL/twico-ui/issues/531) [#536](https://github.com/EncryptionL/twico-ui/issues/536) [#543](https://github.com/EncryptionL/twico-ui/issues/543) [#543](https://github.com/EncryptionL/twico-ui/issues/543)

### Features

* **build:** keep the authoring stylesheet's comments, ship a minified copy beside it ([71d5c79](https://github.com/EncryptionL/twico-ui/commit/71d5c794b982eb7b3e2d35fd882b5cf4a2df3e37)), closes [#534](https://github.com/EncryptionL/twico-ui/issues/534) [454/#455](https://github.com/EncryptionL/twico-ui/issues/455) [#534](https://github.com/EncryptionL/twico-ui/issues/534) [#539](https://github.com/EncryptionL/twico-ui/issues/539) [#534](https://github.com/EncryptionL/twico-ui/issues/534) [#539](https://github.com/EncryptionL/twico-ui/issues/539)
* **data-display:** per-row selectability, a controlled selection, and a row height that persists ([12383ef](https://github.com/EncryptionL/twico-ui/commit/12383ef26d70f724c7ab0d2d24a8efc4fae8ff6a)), closes [#540](https://github.com/EncryptionL/twico-ui/issues/540) [#479](https://github.com/EncryptionL/twico-ui/issues/479) [#541](https://github.com/EncryptionL/twico-ui/issues/541) [#478](https://github.com/EncryptionL/twico-ui/issues/478) [#542](https://github.com/EncryptionL/twico-ui/issues/542) [#540](https://github.com/EncryptionL/twico-ui/issues/540) [#541](https://github.com/EncryptionL/twico-ui/issues/541) [#542](https://github.com/EncryptionL/twico-ui/issues/542)

## [1.51.2](https://github.com/EncryptionL/twico-ui/compare/v1.51.1...v1.51.2) (2026-11-17)


### Bug Fixes

* **build:** make the CSS comment strippers line-ending agnostic, so the stylesheet is deterministic ([164c626](https://github.com/EncryptionL/twico-ui/commit/164c626250a22275963d005a68d122d2ed675df0)), closes [pre-#534](https://github.com/pre-/issues/534)
* **inputs:** let the wrap floor reach a fragment cell's fields, and give that cell's non-field child a lane ([e8c2c82](https://github.com/EncryptionL/twico-ui/commit/e8c2c8204843e17a5cdf1e1505bd346deecb9f57)), closes [#530](https://github.com/EncryptionL/twico-ui/issues/530) [#524](https://github.com/EncryptionL/twico-ui/issues/524) [#531](https://github.com/EncryptionL/twico-ui/issues/531) [#532](https://github.com/EncryptionL/twico-ui/issues/532) [#527](https://github.com/EncryptionL/twico-ui/issues/527) [#533](https://github.com/EncryptionL/twico-ui/issues/533) [#527](https://github.com/EncryptionL/twico-ui/issues/527) [#531](https://github.com/EncryptionL/twico-ui/issues/531) [#530](https://github.com/EncryptionL/twico-ui/issues/530) [#531](https://github.com/EncryptionL/twico-ui/issues/531) [#532](https://github.com/EncryptionL/twico-ui/issues/532)
* **inputs:** make every fragment-cell test depth <= 2, so a validation error stops re-flowing the row ([88199f5](https://github.com/EncryptionL/twico-ui/commit/88199f54ed34d352411ace4c4cbaeb57b0868138)), closes [#533](https://github.com/EncryptionL/twico-ui/issues/533) [#519](https://github.com/EncryptionL/twico-ui/issues/519) [#534](https://github.com/EncryptionL/twico-ui/issues/534)


### Performance Improvements

* **build:** stop shipping the scoped-style CSS comments, cutting 20.26 kB (14.5%) off the bundle ([f2876e4](https://github.com/EncryptionL/twico-ui/commit/f2876e49d4bc12bd989b5324c1474f0f74eea79c))

## [1.51.1](https://github.com/EncryptionL/twico-ui/compare/v1.51.0...v1.51.1) (2026-11-17)


### Bug Fixes

* **inputs:** give FieldRow a shared footer band, so a wrapping hint stops re-breaking the row ([62dfb97](https://github.com/EncryptionL/twico-ui/commit/62dfb979035d0bfd9b203ce1727369e21c829723)), closes [#526](https://github.com/EncryptionL/twico-ui/issues/526) [#527](https://github.com/EncryptionL/twico-ui/issues/527) [519-#525](https://github.com/519-/issues/525)

# [1.51.0](https://github.com/EncryptionL/twico-ui/compare/v1.50.0...v1.51.0) (2026-11-16)


### Bug Fixes

* **inputs:** draw FieldRow's lane in one place, stretch by default, honour pressedTone="primary" ([4ccaa31](https://github.com/EncryptionL/twico-ui/commit/4ccaa31d91b94df4efb738a857539d40204435df)), closes [#519](https://github.com/EncryptionL/twico-ui/issues/519) [#508](https://github.com/EncryptionL/twico-ui/issues/508) [#520](https://github.com/EncryptionL/twico-ui/issues/520) [#521](https://github.com/EncryptionL/twico-ui/issues/521) [#522](https://github.com/EncryptionL/twico-ui/issues/522) [#509](https://github.com/EncryptionL/twico-ui/issues/509) [#509](https://github.com/EncryptionL/twico-ui/issues/509) [#523](https://github.com/EncryptionL/twico-ui/issues/523) [#513](https://github.com/EncryptionL/twico-ui/issues/513)


### Features

* **inputs:** add FieldRow minChildWidth + footerLines, and row-lay-out a fragment child ([c18559b](https://github.com/EncryptionL/twico-ui/commit/c18559be6f8fb9aaeabdcf132f178899282690bf)), closes [#524](https://github.com/EncryptionL/twico-ui/issues/524) [#525](https://github.com/EncryptionL/twico-ui/issues/525) [#526](https://github.com/EncryptionL/twico-ui/issues/526) [post-#519](https://github.com/post-/issues/519) [#524](https://github.com/EncryptionL/twico-ui/issues/524) [#520](https://github.com/EncryptionL/twico-ui/issues/520) [#525](https://github.com/EncryptionL/twico-ui/issues/525) [#521](https://github.com/EncryptionL/twico-ui/issues/521) [#519](https://github.com/EncryptionL/twico-ui/issues/519) [#526](https://github.com/EncryptionL/twico-ui/issues/526) [#519](https://github.com/EncryptionL/twico-ui/issues/519)

# [1.50.0](https://github.com/EncryptionL/twico-ui/compare/v1.49.0...v1.50.0) (2026-11-16)


### Features

* **inputs:** add FieldRow, default pressedTone to tone, seed filters from a filterable column ([d76565d](https://github.com/EncryptionL/twico-ui/commit/d76565d350f6f1414185c5f87c8dfb220298d1c4)), closes [#508](https://github.com/EncryptionL/twico-ui/issues/508) [#494](https://github.com/EncryptionL/twico-ui/issues/494) [#494](https://github.com/EncryptionL/twico-ui/issues/494) [#509](https://github.com/EncryptionL/twico-ui/issues/509) [#430](https://github.com/EncryptionL/twico-ui/issues/430) [#513](https://github.com/EncryptionL/twico-ui/issues/513) [#517](https://github.com/EncryptionL/twico-ui/issues/517)

# [1.49.0](https://github.com/EncryptionL/twico-ui/compare/v1.48.0...v1.49.0) (2026-11-05)


### Bug Fixes

* **tokens:** make the plain tones clear 4.5:1 against their own ink ([78a727d](https://github.com/EncryptionL/twico-ui/commit/78a727d193010a717405ee14af038e39f1baf65b)), closes [#455](https://github.com/EncryptionL/twico-ui/issues/455) [#504](https://github.com/EncryptionL/twico-ui/issues/504) [#504](https://github.com/EncryptionL/twico-ui/issues/504) [#1e1b4b](https://github.com/EncryptionL/twico-ui/issues/1e1b4b) [#e11d48](https://github.com/EncryptionL/twico-ui/issues/e11d48) [#1e1b4b](https://github.com/EncryptionL/twico-ui/issues/1e1b4b) [#818cf8](https://github.com/EncryptionL/twico-ui/issues/818cf8) [#052e1d](https://github.com/EncryptionL/twico-ui/issues/052e1d) [#10b981](https://github.com/EncryptionL/twico-ui/issues/10b981) [#2c0610](https://github.com/EncryptionL/twico-ui/issues/2c0610) [#f43f5e](https://github.com/EncryptionL/twico-ui/issues/f43f5e)


### Features

* **button:** widen tone to the full Tone scale, not just primary|danger ([ec640c3](https://github.com/EncryptionL/twico-ui/commit/ec640c3f4c0faa5c19b6cab4b73a8a5758628864)), closes [#451a03](https://github.com/EncryptionL/twico-ui/issues/451a03) [#082f49](https://github.com/EncryptionL/twico-ui/issues/082f49)

# [1.48.0](https://github.com/EncryptionL/twico-ui/compare/v1.47.0...v1.48.0) (2026-10-23)


### Features

* **datatable:** vertical alignment at three levels — table, row, column ([221978b](https://github.com/EncryptionL/twico-ui/commit/221978b1db3527d97b93335a9b36b9274d2c8b10))

# [1.47.0](https://github.com/EncryptionL/twico-ui/compare/v1.46.0...v1.47.0) (2026-10-23)


### Features

* **inputs:** reserveFooter — keep a field's footer lane open so rows stay aligned ([223ef88](https://github.com/EncryptionL/twico-ui/commit/223ef8841b41b8fc10e6224530c392ceda2b9a98)), closes [#471](https://github.com/EncryptionL/twico-ui/issues/471)

# [1.46.0](https://github.com/EncryptionL/twico-ui/compare/v1.45.1...v1.46.0) (2026-10-21)


### Features

* **datatable,cardgrid:** selectionSummary slot, and move toolbarActions after the built-ins ([8ddbad9](https://github.com/EncryptionL/twico-ui/commit/8ddbad9c3d3321e585d895115ed4bb0b1a9c0c27)), closes [#492](https://github.com/EncryptionL/twico-ui/issues/492) [#478](https://github.com/EncryptionL/twico-ui/issues/478) [#286](https://github.com/EncryptionL/twico-ui/issues/286)

## [1.45.1](https://github.com/EncryptionL/twico-ui/compare/v1.45.0...v1.45.1) (2026-10-21)


### Bug Fixes

* **input:** forward ref to the inner <input>, matching Textarea ([be39c72](https://github.com/EncryptionL/twico-ui/commit/be39c729a29961acd7987efd80732a9531c96546))
* **input:** keep Input tree-shakeable and honour React 19 cleanup refs ([5c04961](https://github.com/EncryptionL/twico-ui/commit/5c049610b62817f3e0e122c7998e78a8c20b1a4b)), closes [#414](https://github.com/EncryptionL/twico-ui/issues/414) [#488](https://github.com/EncryptionL/twico-ui/issues/488)


### Performance Improvements

* **components:** make every forwardRef tree-shakeable, and forward refs from nine more ([3e22dd7](https://github.com/EncryptionL/twico-ui/commit/3e22dd73a1e9191d2a87ae801af0ca6a1fc3cd90)), closes [#489](https://github.com/EncryptionL/twico-ui/issues/489) [#414](https://github.com/EncryptionL/twico-ui/issues/414) [#490](https://github.com/EncryptionL/twico-ui/issues/490) [#488](https://github.com/EncryptionL/twico-ui/issues/488) [#488](https://github.com/EncryptionL/twico-ui/issues/488) [#490](https://github.com/EncryptionL/twico-ui/issues/490)

# [1.45.0](https://github.com/EncryptionL/twico-ui/compare/v1.44.0...v1.45.0) (2026-10-16)


### Bug Fixes

* **datatable:** lift getRowStyle's background off the <tr> instead of copying it ([e54165e](https://github.com/EncryptionL/twico-ui/commit/e54165e918dad9d8f0f819890ebb718684bdfc07)), closes [#242](https://github.com/EncryptionL/twico-ui/issues/242) [#481](https://github.com/EncryptionL/twico-ui/issues/481)


### Features

* **datatable:** getRowStyle / getRowClassName — row-level style hooks ([56a80e8](https://github.com/EncryptionL/twico-ui/commit/56a80e8c7adeb293923b5f2e490cf62234df3a3a)), closes [#345](https://github.com/EncryptionL/twico-ui/issues/345) [#242](https://github.com/EncryptionL/twico-ui/issues/242)

# [1.44.0](https://github.com/EncryptionL/twico-ui/compare/v1.43.0...v1.44.0) (2026-10-16)


### Features

* **cardgrid,datatable:** selection + batch actions on CardGrid, disabledReason on batch actions ([dac8b30](https://github.com/EncryptionL/twico-ui/commit/dac8b30a36ad3387e09678435803dfaf474e02dd)), closes [#478](https://github.com/EncryptionL/twico-ui/issues/478) [#479](https://github.com/EncryptionL/twico-ui/issues/479) [#322](https://github.com/EncryptionL/twico-ui/issues/322) [399/#419](https://github.com/EncryptionL/twico-ui/issues/419) [pre-#460](https://github.com/pre-/issues/460)

# [1.43.0](https://github.com/EncryptionL/twico-ui/compare/v1.42.1...v1.43.0) (2026-10-07)


### Bug Fixes

* **a11y:** close the gaps a review of the two review-fix commits found ([1de997b](https://github.com/EncryptionL/twico-ui/commit/1de997ba4035910e6c7be606ca9b23772a25a638)), closes [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#052e1d](https://github.com/EncryptionL/twico-ui/issues/052e1d) [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#459](https://github.com/EncryptionL/twico-ui/issues/459) [#460](https://github.com/EncryptionL/twico-ui/issues/460) [#463](https://github.com/EncryptionL/twico-ui/issues/463) [#462](https://github.com/EncryptionL/twico-ui/issues/462) [#463](https://github.com/EncryptionL/twico-ui/issues/463)
* **a11y:** close the gaps an adversarial review found in the major fixes ([8a15a0c](https://github.com/EncryptionL/twico-ui/commit/8a15a0cb3deb95e748e79e6329ab4e52fc45949e)), closes [#459](https://github.com/EncryptionL/twico-ui/issues/459) [#459](https://github.com/EncryptionL/twico-ui/issues/459) [#451](https://github.com/EncryptionL/twico-ui/issues/451) [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#455](https://github.com/EncryptionL/twico-ui/issues/455) [#453](https://github.com/EncryptionL/twico-ui/issues/453) [#460](https://github.com/EncryptionL/twico-ui/issues/460) [#461](https://github.com/EncryptionL/twico-ui/issues/461)
* **a11y:** close the gaps an adversarial review found in the minor fixes ([31e4822](https://github.com/EncryptionL/twico-ui/commit/31e482274da80bc8ec117802b94cfb4cb08485ef)), closes [#463](https://github.com/EncryptionL/twico-ui/issues/463) [#462](https://github.com/EncryptionL/twico-ui/issues/462) [#449](https://github.com/EncryptionL/twico-ui/issues/449) [#178](https://github.com/EncryptionL/twico-ui/issues/178) [#449](https://github.com/EncryptionL/twico-ui/issues/449) [#ffffff](https://github.com/EncryptionL/twico-ui/issues/ffffff) [#176](https://github.com/EncryptionL/twico-ui/issues/176) [#473](https://github.com/EncryptionL/twico-ui/issues/473) [#466](https://github.com/EncryptionL/twico-ui/issues/466) [pre-#466](https://github.com/pre-/issues/466) [#471](https://github.com/EncryptionL/twico-ui/issues/471) [#462](https://github.com/EncryptionL/twico-ui/issues/462)
* **a11y:** close the gaps the fourth review round found ([5cfa621](https://github.com/EncryptionL/twico-ui/commit/5cfa6216db814d732f9b24c5f754847dd4d9d6f4)), closes [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#451](https://github.com/EncryptionL/twico-ui/issues/451) [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#460](https://github.com/EncryptionL/twico-ui/issues/460) [#451](https://github.com/EncryptionL/twico-ui/issues/451) [#455](https://github.com/EncryptionL/twico-ui/issues/455) [#466](https://github.com/EncryptionL/twico-ui/issues/466) [#451](https://github.com/EncryptionL/twico-ui/issues/451)
* **a11y:** fix the thirteen minor findings from the library audit ([9470740](https://github.com/EncryptionL/twico-ui/commit/9470740eee7169d2879cd662880bcb637694542d)), closes [#466](https://github.com/EncryptionL/twico-ui/issues/466) [#1](https://github.com/EncryptionL/twico-ui/issues/1) [#462](https://github.com/EncryptionL/twico-ui/issues/462) [#449](https://github.com/EncryptionL/twico-ui/issues/449) [#463](https://github.com/EncryptionL/twico-ui/issues/463) [#464](https://github.com/EncryptionL/twico-ui/issues/464) [#470](https://github.com/EncryptionL/twico-ui/issues/470) [#472](https://github.com/EncryptionL/twico-ui/issues/472) [#467](https://github.com/EncryptionL/twico-ui/issues/467) [#468](https://github.com/EncryptionL/twico-ui/issues/468) [#465](https://github.com/EncryptionL/twico-ui/issues/465) [#469](https://github.com/EncryptionL/twico-ui/issues/469) [#471](https://github.com/EncryptionL/twico-ui/issues/471) [#473](https://github.com/EncryptionL/twico-ui/issues/473) [#474](https://github.com/EncryptionL/twico-ui/issues/474)
* **datatable:** keep toolbar button names when the toolbar collapses ([f6d2234](https://github.com/EncryptionL/twico-ui/commit/f6d2234b0f967ec767d026fce21466cfd0617932))
* **overlay:** decide trigger keyboard activation at event time, not statically ([d7fb13d](https://github.com/EncryptionL/twico-ui/commit/d7fb13d5b6a9a0c83df355c24b8934d143549286)), closes [#447](https://github.com/EncryptionL/twico-ui/issues/447) [#450](https://github.com/EncryptionL/twico-ui/issues/450)
* **overlay:** give a cloned non-button trigger a valid role, and Popover keyboard activation ([e7288af](https://github.com/EncryptionL/twico-ui/commit/e7288afd92481fe71a08b600cf9434c6e1614971))
* **tokens:** lift quiet text and soft tone foregrounds to WCAG AA ([26e04d6](https://github.com/EncryptionL/twico-ui/commit/26e04d6c29513f3df4c247c00945cfe46ae6705a))


### Features

* **a11y:** fix the eleven major findings from the library audit ([f1819ae](https://github.com/EncryptionL/twico-ui/commit/f1819ae0775b7ca9045d66f3cc96c8ae81cac98a)), closes [#451](https://github.com/EncryptionL/twico-ui/issues/451) [#456](https://github.com/EncryptionL/twico-ui/issues/456) [#454](https://github.com/EncryptionL/twico-ui/issues/454) [#455](https://github.com/EncryptionL/twico-ui/issues/455) [#453](https://github.com/EncryptionL/twico-ui/issues/453) [#457](https://github.com/EncryptionL/twico-ui/issues/457) [#459](https://github.com/EncryptionL/twico-ui/issues/459) [#458](https://github.com/EncryptionL/twico-ui/issues/458) [#452](https://github.com/EncryptionL/twico-ui/issues/452) [#460](https://github.com/EncryptionL/twico-ui/issues/460) [#461](https://github.com/EncryptionL/twico-ui/issues/461) [#451](https://github.com/EncryptionL/twico-ui/issues/451)
* **accordion:** add mountOnOpen / unmountOnClose to defer collapsed panel content ([affc98d](https://github.com/EncryptionL/twico-ui/commit/affc98da96bd0edefc3ffbe5ef74bb4d61561c43))


### Performance Improvements

* **fonts:** ship the webfonts as WOFF2 instead of TTF ([55b2a3a](https://github.com/EncryptionL/twico-ui/commit/55b2a3a1e96786d10251af54507b1917c6be677e))

## [1.42.1](https://github.com/EncryptionL/twico-ui/compare/v1.42.0...v1.42.1) (2026-09-24)


### Bug Fixes

* **datatable:** limit the batch-picker escape hatch to server mode ([804d7cb](https://github.com/EncryptionL/twico-ui/commit/804d7cbd39b50190469a31b44477ee9755f07560)), closes [#428](https://github.com/EncryptionL/twico-ui/issues/428) [#433](https://github.com/EncryptionL/twico-ui/issues/433) [#432](https://github.com/EncryptionL/twico-ui/issues/432) [#244](https://github.com/EncryptionL/twico-ui/issues/244)
* **datatable:** offer per-row editable columns when the selection is on an unloaded page ([33c8cc4](https://github.com/EncryptionL/twico-ui/commit/33c8cc4174bcc07410740b923b7221b26a887d4c)), closes [#428](https://github.com/EncryptionL/twico-ui/issues/428) [#428](https://github.com/EncryptionL/twico-ui/issues/428)

# [1.42.0](https://github.com/EncryptionL/twico-ui/compare/v1.41.1...v1.42.0) (2026-09-24)


### Bug Fixes

* **datatable:** gate row-tree sub-rows in the batch write + document the 4-arg onBatchUpdate ([1cfb163](https://github.com/EncryptionL/twico-ui/commit/1cfb1638aca476b3234800fb547cbcd78662807d)), closes [#432](https://github.com/EncryptionL/twico-ui/issues/432) [#359](https://github.com/EncryptionL/twico-ui/issues/359) [#428](https://github.com/EncryptionL/twico-ui/issues/428) [#428](https://github.com/EncryptionL/twico-ui/issues/428)


### Features

* **datatable:** report rowPatches + skippedKeys from onBatchUpdate ([f15be7f](https://github.com/EncryptionL/twico-ui/commit/f15be7f6c9611d099f50df850acc47c3bb769bfa))

## [1.41.1](https://github.com/EncryptionL/twico-ui/compare/v1.41.0...v1.41.1) (2026-09-24)


### Bug Fixes

* **button:** make the neutral pressed tone legible in dark mode ([7cd0cf0](https://github.com/EncryptionL/twico-ui/commit/7cd0cf019b44be2246b2dde870325fffc2c9228c)), closes [#411](https://github.com/EncryptionL/twico-ui/issues/411) [#0b1222](https://github.com/EncryptionL/twico-ui/issues/0b1222) [#0f172a](https://github.com/EncryptionL/twico-ui/issues/0f172a) [#411](https://github.com/EncryptionL/twico-ui/issues/411)
* **datatable:** apply per-row editable to batch write ([#428](https://github.com/EncryptionL/twico-ui/issues/428)) + reveal once per activeCell ([#429](https://github.com/EncryptionL/twico-ui/issues/429)) ([363044f](https://github.com/EncryptionL/twico-ui/commit/363044f10c4dafcc90caf68b5d8464a7ccff7e41)), closes [#424](https://github.com/EncryptionL/twico-ui/issues/424)
* **datatable:** make batch keys×patch safe for mixed columns ([#428](https://github.com/EncryptionL/twico-ui/issues/428)) + converge virtualized reveal ([#429](https://github.com/EncryptionL/twico-ui/issues/429)) ([394a79c](https://github.com/EncryptionL/twico-ui/commit/394a79caacc8136403fa6b5386a53cd6b1d64021))

# [1.41.0](https://github.com/EncryptionL/twico-ui/compare/v1.40.0...v1.41.0) (2026-09-23)


### Bug Fixes

* **combobox:** keep active option in sync with a filtering defaultQuery ([2d13c08](https://github.com/EncryptionL/twico-ui/commit/2d13c0813cad21c5cda267f5344b2213715b48e2)), closes [#425](https://github.com/EncryptionL/twico-ui/issues/425)


### Features

* **combobox:** add defaultQuery + onOpenChange for cell-editor use ([4d65be7](https://github.com/EncryptionL/twico-ui/commit/4d65be7f0062cf77abd438a1b342393e944f5562))

# [1.40.0](https://github.com/EncryptionL/twico-ui/compare/v1.39.0...v1.40.0) (2026-09-23)


### Bug Fixes

* address adversarial-review findings on the [#410](https://github.com/EncryptionL/twico-ui/issues/410)-424 batch ([f01783f](https://github.com/EncryptionL/twico-ui/commit/f01783f61f6fb93077419362c155a3ad4b64c598)), closes [#410-424](https://github.com/EncryptionL/twico-ui/issues/410-424) [#421](https://github.com/EncryptionL/twico-ui/issues/421)
* **imageviewer:** restore per-component tree-shaking (size-budget regression) ([20562b4](https://github.com/EncryptionL/twico-ui/commit/20562b4d1dfe7a372a70c6d3fee5c725dbd3a77a))


### Features

* **buttons:** keep the pressed look on hover + per-tone pressed fill ([#418](https://github.com/EncryptionL/twico-ui/issues/418), [#411](https://github.com/EncryptionL/twico-ui/issues/411)) ([2c3dd29](https://github.com/EncryptionL/twico-ui/commit/2c3dd2930ff36828f4d329fd30a980ce0edf01eb))
* **datatable,overlays:** row-action event + disabled a11y, nested disabled-trigger tooltips ([#419](https://github.com/EncryptionL/twico-ui/issues/419), [#420](https://github.com/EncryptionL/twico-ui/issues/420)) ([f0d5409](https://github.com/EncryptionL/twico-ui/commit/f0d5409b680bfe50bdd8f40f4c5ecefd6945dd30))
* **datatable:** editor Escape/dropdown fix, staged patch + silent draft, per-row editable ([#412](https://github.com/EncryptionL/twico-ui/issues/412), [#413](https://github.com/EncryptionL/twico-ui/issues/413), [#423](https://github.com/EncryptionL/twico-ui/issues/423), [#424](https://github.com/EncryptionL/twico-ui/issues/424)) ([60fde4f](https://github.com/EncryptionL/twico-ui/commit/60fde4f40b8a732ddc74efeb84e16147abed6241))
* **datatable:** keyboard follow-ups — widget ArrowDown on popup triggers, Enter/Space on in-cell controls, activeCell jump ([#410](https://github.com/EncryptionL/twico-ui/issues/410), [#422](https://github.com/EncryptionL/twico-ui/issues/422), [#421](https://github.com/EncryptionL/twico-ui/issues/421)) ([aad8ed7](https://github.com/EncryptionL/twico-ui/commit/aad8ed7ba7fec46becd257d948cafdc4fa7e019b))
* **sidebar,fileupload,avatarmenu,imageviewer:** footer edge, a11y, header/width, fit/ref/radius ([#417](https://github.com/EncryptionL/twico-ui/issues/417), [#415](https://github.com/EncryptionL/twico-ui/issues/415), [#416](https://github.com/EncryptionL/twico-ui/issues/416), [#414](https://github.com/EncryptionL/twico-ui/issues/414)) ([6b4c7c0](https://github.com/EncryptionL/twico-ui/commit/6b4c7c0b84cd00995c0f6876ea2426a3c9d060c2))

# [1.39.0](https://github.com/EncryptionL/twico-ui/compare/v1.38.0...v1.39.0) (2026-09-22)


### Bug Fixes

* address adversarial-review findings on the [#389](https://github.com/EncryptionL/twico-ui/issues/389)-[#408](https://github.com/EncryptionL/twico-ui/issues/408) batch ([26124c5](https://github.com/EncryptionL/twico-ui/commit/26124c50f7c5e8bef6626ca9ba603f053d26e8b6)), closes [389/#398](https://github.com/EncryptionL/twico-ui/issues/398)
* **datatable:** keep the header overflow tooltip working after the [#400](https://github.com/EncryptionL/twico-ui/issues/400) text-span wrap ([3375800](https://github.com/EncryptionL/twico-ui/commit/3375800c4b19c408a30e26c82a3ea393c29ad87e))
* **site:** render ImageViewer controlled variation as a component (React [#310](https://github.com/EncryptionL/twico-ui/issues/310)) ([827d56a](https://github.com/EncryptionL/twico-ui/commit/827d56a8134d3149f7e2f8cbe275394473bd24e7))


### Features

* **buttons:** pressed (toggle) state on Button/IconButton + new ToggleGroup ([#405](https://github.com/EncryptionL/twico-ui/issues/405)) ([8182da7](https://github.com/EncryptionL/twico-ui/commit/8182da786cc54c6e3ec7e405ab4d9fca3c96cf12))
* **datatable:** column align, defaultColumn, row-action links + fixes ([#397](https://github.com/EncryptionL/twico-ui/issues/397), [#399](https://github.com/EncryptionL/twico-ui/issues/399), [#400](https://github.com/EncryptionL/twico-ui/issues/400), [#403](https://github.com/EncryptionL/twico-ui/issues/403), [#404](https://github.com/EncryptionL/twico-ui/issues/404), [#408](https://github.com/EncryptionL/twico-ui/issues/408)) ([fe9b5e3](https://github.com/EncryptionL/twico-ui/commit/fe9b5e3bc282b0a377d2216368f877346008b185)), closes [#386](https://github.com/EncryptionL/twico-ui/issues/386)
* **datatable:** controllable group collapse + persisted grouping, controlled activeCell + scroll-to-cell ([#393](https://github.com/EncryptionL/twico-ui/issues/393), [#395](https://github.com/EncryptionL/twico-ui/issues/395)) ([82af4f3](https://github.com/EncryptionL/twico-ui/commit/82af4f3e073e4578b1ef087fb9f6f493b0234548)), closes [#324](https://github.com/EncryptionL/twico-ui/issues/324)
* **datatable:** guard in-cell popup keys + opt-in widget cell navigation ([#391](https://github.com/EncryptionL/twico-ui/issues/391), [#392](https://github.com/EncryptionL/twico-ui/issues/392)) ([f12f361](https://github.com/EncryptionL/twico-ui/commit/f12f361bf5fea12e1dd5f695b5af01f4db55d625))
* **datatable:** renderEditCell staging + commitPatch, batched clipboard commit, edit signal ([#390](https://github.com/EncryptionL/twico-ui/issues/390), [#394](https://github.com/EncryptionL/twico-ui/issues/394), [#396](https://github.com/EncryptionL/twico-ui/issues/396)) ([6b5ba44](https://github.com/EncryptionL/twico-ui/commit/6b5ba447b07fb6ee8fef058c756b8bf3fbb60847))
* **fileupload:** headless trigger + open() handle + useFilePicker hook ([#406](https://github.com/EncryptionL/twico-ui/issues/406)) ([560881b](https://github.com/EncryptionL/twico-ui/commit/560881b90e06379d3c8676cd75e50e0cb947a21a))
* **imageviewer:** new zoomable image viewer + raise full-barrel size budget ([#407](https://github.com/EncryptionL/twico-ui/issues/407), [#405](https://github.com/EncryptionL/twico-ui/issues/405)) ([4210df9](https://github.com/EncryptionL/twico-ui/commit/4210df9966b12adf56cc2ca8c7f44c32af020ca7)), closes [#406](https://github.com/EncryptionL/twico-ui/issues/406)
* **overlays:** dismissable-layer stack so Escape/backdrop hit only the topmost layer ([#389](https://github.com/EncryptionL/twico-ui/issues/389)) ([8bff874](https://github.com/EncryptionL/twico-ui/commit/8bff874f8145503f3f280eb0608231853437d38d))
* **sidebar,avatarmenu:** scroll short rails, footerInset + AvatarMenu fullWidth ([#401](https://github.com/EncryptionL/twico-ui/issues/401), [#402](https://github.com/EncryptionL/twico-ui/issues/402)) ([cd318db](https://github.com/EncryptionL/twico-ui/commit/cd318dbcddc56fd0154fbd6d9c76fe8aef40b1d3))
* **tooltip,button:** show tooltips on disabled triggers + focusableWhenDisabled ([#398](https://github.com/EncryptionL/twico-ui/issues/398)) ([0deb710](https://github.com/EncryptionL/twico-ui/commit/0deb7103c95b0d818c18bf9958886dfff525f83e))

# [1.38.0](https://github.com/EncryptionL/twico-ui/compare/v1.37.2...v1.38.0) (2026-09-22)


### Features

* **datatable,tooltip:** toolbar/group-bar controls + rich tooltip labels ([#385](https://github.com/EncryptionL/twico-ui/issues/385), [#386](https://github.com/EncryptionL/twico-ui/issues/386), [#387](https://github.com/EncryptionL/twico-ui/issues/387)) ([a89fb1f](https://github.com/EncryptionL/twico-ui/commit/a89fb1f4885bc51f2383b4c3437eb502aa574a37))

## [1.37.2](https://github.com/EncryptionL/twico-ui/compare/v1.37.1...v1.37.2) (2026-09-18)


### Bug Fixes

* **datatable,code:** clipboard paste/copy work outside a secure context ([#380](https://github.com/EncryptionL/twico-ui/issues/380)) ([29aa913](https://github.com/EncryptionL/twico-ui/commit/29aa91382df6df40333ec49132b8883ec6f56b9f)), closes [#343](https://github.com/EncryptionL/twico-ui/issues/343)
* **datatable,code:** harden [#380](https://github.com/EncryptionL/twico-ui/issues/380) clipboard fix (review follow-ups) ([849c9f8](https://github.com/EncryptionL/twico-ui/commit/849c9f88d331e38d5fd1faf41401b8424e904541))

## [1.37.1](https://github.com/EncryptionL/twico-ui/compare/v1.37.0...v1.37.1) (2026-09-14)


### Bug Fixes

* **image:** let explicit width/height win over fit's container fill ([#378](https://github.com/EncryptionL/twico-ui/issues/378)) ([770823d](https://github.com/EncryptionL/twico-ui/commit/770823ddced42288e623bb00e8f92886bd01d373))

# [1.37.0](https://github.com/EncryptionL/twico-ui/compare/v1.36.1...v1.37.0) (2026-09-11)


### Features

* **overlay:** safer Dialog/Drawer defaults + Popover height clamp ([#371](https://github.com/EncryptionL/twico-ui/issues/371), [#372](https://github.com/EncryptionL/twico-ui/issues/372), [#373](https://github.com/EncryptionL/twico-ui/issues/373)) ([0f7a386](https://github.com/EncryptionL/twico-ui/commit/0f7a38656956bb9ef7cdd0331d2b5e6776aa7d7c))

## [1.36.1](https://github.com/EncryptionL/twico-ui/compare/v1.36.0...v1.36.1) (2026-09-09)


### Bug Fixes

* **datatable:** runtime combine into a valueGetter/renderCell target ([#369](https://github.com/EncryptionL/twico-ui/issues/369)) ([6363f38](https://github.com/EncryptionL/twico-ui/commit/6363f38ffd2b754dc7be9ddb6f47cbfc9bab10e2)), closes [#338](https://github.com/EncryptionL/twico-ui/issues/338)

# [1.36.0](https://github.com/EncryptionL/twico-ui/compare/v1.35.0...v1.36.0) (2026-09-09)


### Features

* **datatable:** custom column header via renderHeader ([#367](https://github.com/EncryptionL/twico-ui/issues/367)) ([647ab35](https://github.com/EncryptionL/twico-ui/commit/647ab35d171170b215d2945c5aa624e02230f144))

# [1.35.0](https://github.com/EncryptionL/twico-ui/compare/v1.34.0...v1.35.0) (2026-08-28)


### Bug Fixes

* **datatable:** harden [#359](https://github.com/EncryptionL/twico-ui/issues/359) row-tree (server no-refire, child edit, numbering, cycle) ([7c0c70b](https://github.com/EncryptionL/twico-ui/commit/7c0c70b11b1689a8f60912df3a9cbcc3a2c36a8c)), closes [#350](https://github.com/EncryptionL/twico-ui/issues/350) [#350](https://github.com/EncryptionL/twico-ui/issues/350)


### Features

* **datatable:** server-mode lazy row-tree — getRowCanExpand/getSubRows/getRowDepth ([15c7c76](https://github.com/EncryptionL/twico-ui/commit/15c7c767212940c96d5f031466bd251ee4cc83cb)), closes [#350](https://github.com/EncryptionL/twico-ui/issues/350) [#350](https://github.com/EncryptionL/twico-ui/issues/350) [#350](https://github.com/EncryptionL/twico-ui/issues/350) [#359](https://github.com/EncryptionL/twico-ui/issues/359)

# [1.34.0](https://github.com/EncryptionL/twico-ui/compare/v1.33.1...v1.34.0) (2026-08-14)


### Bug Fixes

* **slider:** harden editable inputs (a11y label, mobile minus, form Enter) ([8acc6aa](https://github.com/EncryptionL/twico-ui/commit/8acc6aae0d805fa57da3622595423b5658b61710)), closes [#351](https://github.com/EncryptionL/twico-ui/issues/351)


### Features

* **datatable:** expandable/collapsible rows via renderRowDetail (first pass) ([54a4954](https://github.com/EncryptionL/twico-ui/commit/54a495485f3430a37c4ce4191a96653a286d8307))
* **slider:** editable numeric inputs — type an exact value, synced with thumbs ([b804c65](https://github.com/EncryptionL/twico-ui/commit/b804c650e416a01992a1fc13d67bed2ec5e45250))

## [1.33.1](https://github.com/EncryptionL/twico-ui/compare/v1.33.0...v1.33.1) (2026-08-11)


### Bug Fixes

* **tooltip:** make the bubble non-interactive so it never blocks neighbours ([b4b197a](https://github.com/EncryptionL/twico-ui/commit/b4b197a60f1df64eb357939f7e5098d3022c56cd)), closes [#348](https://github.com/EncryptionL/twico-ui/issues/348)

# [1.33.0](https://github.com/EncryptionL/twico-ui/compare/v1.32.1...v1.33.0) (2026-08-11)


### Features

* **datatable:** per-cell cellClassName/cellStyle hooks on DatatableColumn ([ac58410](https://github.com/EncryptionL/twico-ui/commit/ac58410109b9a67ed7cb78717a3a98a8b8639cb1)), closes [#242](https://github.com/EncryptionL/twico-ui/issues/242) [#345](https://github.com/EncryptionL/twico-ui/issues/345)

## [1.32.1](https://github.com/EncryptionL/twico-ui/compare/v1.32.0...v1.32.1) (2026-08-11)


### Bug Fixes

* **inputs:** suppress clear affordances on disabled controls; ignore datatable keys from editable cells ([e54909f](https://github.com/EncryptionL/twico-ui/commit/e54909fa32fdcb33cbd068b91ddd9f62f098aa08)), closes [#342](https://github.com/EncryptionL/twico-ui/issues/342) [#343](https://github.com/EncryptionL/twico-ui/issues/343) [#342](https://github.com/EncryptionL/twico-ui/issues/342) [#343](https://github.com/EncryptionL/twico-ui/issues/343)

# [1.32.0](https://github.com/EncryptionL/twico-ui/compare/v1.31.1...v1.32.0) (2026-08-06)


### Bug Fixes

* **datatable:** make the batch-editor column-name field drag-resizable (no more truncation) ([e08dc28](https://github.com/EncryptionL/twico-ui/commit/e08dc2883869d956682cdfff239e49d12d8ed663))
* **datatable:** stop the combine editor's Layout options clipping ([db2945c](https://github.com/EncryptionL/twico-ui/commit/db2945cf6e850e449ad56f31e6a0d0304f8ab852)), closes [#339](https://github.com/EncryptionL/twico-ui/issues/339)


### Features

* **datatable:** combined columns — merge several columns' data into one column ([7fe22c4](https://github.com/EncryptionL/twico-ui/commit/7fe22c45c7f762541562db65791a3f34dd904cf8))
* **datatable:** let users build combined columns from the column menu (columnCombining) ([8a36398](https://github.com/EncryptionL/twico-ui/commit/8a36398e90c999528ec3e65a8ec83ec7af188308)), closes [#338](https://github.com/EncryptionL/twico-ui/issues/338)
* **iconbutton:** add as="a" anchor support for icon links ([f65cb0f](https://github.com/EncryptionL/twico-ui/commit/f65cb0ff6b71a7eb001e13564a9686199653dfa9))

## [1.31.1](https://github.com/EncryptionL/twico-ui/compare/v1.31.0...v1.31.1) (2026-08-04)


### Bug Fixes

* **datatable:** make the filter And/Or connector a resizable field (no more truncation) ([15698fd](https://github.com/EncryptionL/twico-ui/commit/15698fdee0191e178cfb0a65cb08775c25d20b91)), closes [#289](https://github.com/EncryptionL/twico-ui/issues/289) [#292](https://github.com/EncryptionL/twico-ui/issues/292)

# [1.31.0](https://github.com/EncryptionL/twico-ui/compare/v1.30.0...v1.31.0) (2026-08-04)


### Bug Fixes

* **datatable:** keep DT_CSS a plain literal so single-component bundles tree-shake ([9574c2b](https://github.com/EncryptionL/twico-ui/commit/9574c2b52be39bdfcd27241a381b463eb7002c11)), closes [#330](https://github.com/EncryptionL/twico-ui/issues/330)


### Features

* **datatable:** MUI DataGrid-style per-row And/Or filter connector + controllable filterLogic ([3d79a1f](https://github.com/EncryptionL/twico-ui/commit/3d79a1f1c2e8f55d439e1bfeb37c0258b37cf5bc)), closes [#303](https://github.com/EncryptionL/twico-ui/issues/303) [#330](https://github.com/EncryptionL/twico-ui/issues/330)

# [1.30.0](https://github.com/EncryptionL/twico-ui/compare/v1.29.0...v1.30.0) (2026-08-04)


### Features

* **inputs,datatable:** clearable inputs, richer select options, and datatable input clears ([e5eadbc](https://github.com/EncryptionL/twico-ui/commit/e5eadbce72db3ed96487bc7097d49c7c7caa6dfb)), closes [#328](https://github.com/EncryptionL/twico-ui/issues/328) [#326](https://github.com/EncryptionL/twico-ui/issues/326) [#327](https://github.com/EncryptionL/twico-ui/issues/327) [#326](https://github.com/EncryptionL/twico-ui/issues/326) [#327](https://github.com/EncryptionL/twico-ui/issues/327) [#328](https://github.com/EncryptionL/twico-ui/issues/328)

# [1.29.0](https://github.com/EncryptionL/twico-ui/compare/v1.28.0...v1.29.0) (2026-08-03)


### Features

* **datatable:** controlled active row for selectionMode="row" (activeRowId) ([#324](https://github.com/EncryptionL/twico-ui/issues/324)) ([c118a06](https://github.com/EncryptionL/twico-ui/commit/c118a069d3f91ce9640b39751cab24717569be2b))

# [1.28.0](https://github.com/EncryptionL/twico-ui/compare/v1.27.0...v1.28.0) (2026-08-03)


### Features

* **datatable:** selection-aware batch actions (predicate disabled/hidden) + onRowSelectionChange ([#322](https://github.com/EncryptionL/twico-ui/issues/322)) ([33a1c36](https://github.com/EncryptionL/twico-ui/commit/33a1c36340e36cf0c9cc763cda7ed5d26fd46baa))

# [1.27.0](https://github.com/EncryptionL/twico-ui/compare/v1.26.0...v1.27.0) (2026-08-03)


### Features

* **datatable:** visible clipboard copy/cut feedback + onCellsCopy/onCellsPaste ([#320](https://github.com/EncryptionL/twico-ui/issues/320)) ([cff0aaa](https://github.com/EncryptionL/twico-ui/commit/cff0aaa1d31241c3772bc7c38c975d5033a9e6f7))

# [1.26.0](https://github.com/EncryptionL/twico-ui/compare/v1.25.0...v1.26.0) (2026-08-03)


### Features

* **datatable:** bottom-left popover grip, cell range selection, keyboard clipboard ([#316](https://github.com/EncryptionL/twico-ui/issues/316), [#317](https://github.com/EncryptionL/twico-ui/issues/317), [#318](https://github.com/EncryptionL/twico-ui/issues/318)) ([0c1a583](https://github.com/EncryptionL/twico-ui/commit/0c1a583ef8b983410547f7f1fb92f8660ec926c3))

# [1.25.0](https://github.com/EncryptionL/twico-ui/compare/v1.24.0...v1.25.0) (2026-08-03)


### Bug Fixes

* **datatable:** commit the default cell editor value on click-away instead of discarding ([#313](https://github.com/EncryptionL/twico-ui/issues/313)) ([08c0050](https://github.com/EncryptionL/twico-ui/commit/08c00501fc20a4deb5e0bf35be0ab9aa46a7c477))


### Features

* **datatable:** default resizablePopovers to true; decouple it from resizableFilters ([#314](https://github.com/EncryptionL/twico-ui/issues/314)) ([c509956](https://github.com/EncryptionL/twico-ui/commit/c509956b11648e6d138777843514ff9a5ec09e85)), closes [#304](https://github.com/EncryptionL/twico-ui/issues/304) [#292](https://github.com/EncryptionL/twico-ui/issues/292)

# [1.24.0](https://github.com/EncryptionL/twico-ui/compare/v1.23.0...v1.24.0) (2026-07-31)


### Features

* **datatable:** filter AND/OR + resizable popovers; fix ghost pinned column ([#302](https://github.com/EncryptionL/twico-ui/issues/302), [#303](https://github.com/EncryptionL/twico-ui/issues/303), [#304](https://github.com/EncryptionL/twico-ui/issues/304)) ([b49f4c1](https://github.com/EncryptionL/twico-ui/commit/b49f4c1174e1c72ca6b786b4faee541744ed5318)), closes [#292](https://github.com/EncryptionL/twico-ui/issues/292) [#294](https://github.com/EncryptionL/twico-ui/issues/294)

# [1.23.0](https://github.com/EncryptionL/twico-ui/compare/v1.22.3...v1.23.0) (2026-07-30)


### Features

* **combobox:** add wrapOptions to wrap long option labels/descriptions ([#300](https://github.com/EncryptionL/twico-ui/issues/300)) ([f0f247b](https://github.com/EncryptionL/twico-ui/commit/f0f247b75b3ce5bb593bbfd682d5feb4f63065d7))

## [1.22.3](https://github.com/EncryptionL/twico-ui/compare/v1.22.2...v1.22.3) (2026-07-29)


### Bug Fixes

* **datatable:** stop stateKey persistence being clobbered under Strict Mode + async columns ([#298](https://github.com/EncryptionL/twico-ui/issues/298)) ([d7ff41e](https://github.com/EncryptionL/twico-ui/commit/d7ff41e2bd9f3e1d20d31eaf2b6ca0ae2348c6ab))

## [1.22.2](https://github.com/EncryptionL/twico-ui/compare/v1.22.1...v1.22.2) (2026-07-29)


### Bug Fixes

* **datatable:** reset optimistic rowReorder overlay when rows change in server mode ([#296](https://github.com/EncryptionL/twico-ui/issues/296)) ([600cb16](https://github.com/EncryptionL/twico-ui/commit/600cb16099faf0f5498c11430773d8375dc593ac))

## [1.22.1](https://github.com/EncryptionL/twico-ui/compare/v1.22.0...v1.22.1) (2026-07-29)


### Bug Fixes

* **datatable:** keep the Filters popover position:fixed (regression from [#292](https://github.com/EncryptionL/twico-ui/issues/292)) ([0d53d05](https://github.com/EncryptionL/twico-ui/commit/0d53d057e861f5327af7b43730b3f143a937205e)), closes [#294](https://github.com/EncryptionL/twico-ui/issues/294)
* **inputs:** portaled dropdown menu re-tracks its trigger's resize ([b6e6843](https://github.com/EncryptionL/twico-ui/commit/b6e6843f2345f60db0719f7e12bef504393e3189)), closes [#292](https://github.com/EncryptionL/twico-ui/issues/292)

# [1.22.0](https://github.com/EncryptionL/twico-ui/compare/v1.21.1...v1.22.0) (2026-07-29)


### Features

* **datatable:** user-resizable filters popover + fields ([4a7aeab](https://github.com/EncryptionL/twico-ui/commit/4a7aeab2e7f08c452b3547f1406df811c9333f03)), closes [#292](https://github.com/EncryptionL/twico-ui/issues/292)

## [1.21.1](https://github.com/EncryptionL/twico-ui/compare/v1.21.0...v1.21.1) (2026-07-29)


### Bug Fixes

* **datatable:** auto-fit filter panel field widths to the widest label ([29ca74c](https://github.com/EncryptionL/twico-ui/commit/29ca74cd89fde500ca024f574488a59feaa87ee0)), closes [#289](https://github.com/EncryptionL/twico-ui/issues/289)
* **overlay:** stack tooltips below toasts, and dropdowns above ([7236003](https://github.com/EncryptionL/twico-ui/commit/7236003bbf97f73b7440abd89b39aa846b02edc1)), closes [#288](https://github.com/EncryptionL/twico-ui/issues/288)

# [1.21.0](https://github.com/EncryptionL/twico-ui/compare/v1.20.2...v1.21.0) (2026-07-28)


### Features

* **datatable:** add toolbarActions slot for custom toolbar controls ([c1c3142](https://github.com/EncryptionL/twico-ui/commit/c1c3142787cb2a21811b16d6774f0e1f2c6045b9)), closes [#286](https://github.com/EncryptionL/twico-ui/issues/286)

## [1.20.2](https://github.com/EncryptionL/twico-ui/compare/v1.20.1...v1.20.2) (2026-07-24)


### Bug Fixes

* **datatable:** restore persisted column order with new columns at their code position ([c1095eb](https://github.com/EncryptionL/twico-ui/commit/c1095eb238239914491ea004a3c297d33c98d69b)), closes [#259](https://github.com/EncryptionL/twico-ui/issues/259) [#284](https://github.com/EncryptionL/twico-ui/issues/284)

## [1.20.1](https://github.com/EncryptionL/twico-ui/compare/v1.20.0...v1.20.1) (2026-07-23)


### Bug Fixes

* **datatable:** Esc cancels a cell edit for custom renderEditCell editors ([f886023](https://github.com/EncryptionL/twico-ui/commit/f88602390edf75b1217b5ecd5a659951ce9c7748)), closes [#273](https://github.com/EncryptionL/twico-ui/issues/273)

# [1.20.0](https://github.com/EncryptionL/twico-ui/compare/v1.19.1...v1.20.0) (2026-07-23)


### Features

* **datatable:** add column filterType, decoupling filter operators from the edit type ([68dbb6e](https://github.com/EncryptionL/twico-ui/commit/68dbb6e80cc3e50fd1072eff5fa8cf2415259ef0)), closes [#271](https://github.com/EncryptionL/twico-ui/issues/271) [263/#267](https://github.com/EncryptionL/twico-ui/issues/267) [#269](https://github.com/EncryptionL/twico-ui/issues/269) [#269](https://github.com/EncryptionL/twico-ui/issues/269) [#270](https://github.com/EncryptionL/twico-ui/issues/270) [#271](https://github.com/EncryptionL/twico-ui/issues/271)

## [1.19.1](https://github.com/EncryptionL/twico-ui/compare/v1.19.0...v1.19.1) (2026-07-23)


### Bug Fixes

* **datatable:** scope the column-reorder grab cursor to the header grip ([666401e](https://github.com/EncryptionL/twico-ui/commit/666401e617050700af531af7abbfd0f5d41bf644)), closes [#267](https://github.com/EncryptionL/twico-ui/issues/267)

# [1.19.0](https://github.com/EncryptionL/twico-ui/compare/v1.18.2...v1.19.0) (2026-07-23)


### Features

* **datatable:** reveal truncated cell/header text via the twico Tooltip ([754534e](https://github.com/EncryptionL/twico-ui/commit/754534eadea6c2ff4b0f6005bc8fd3b8a6f5c92b)), closes [#253](https://github.com/EncryptionL/twico-ui/issues/253) [#253](https://github.com/EncryptionL/twico-ui/issues/253) [#253](https://github.com/EncryptionL/twico-ui/issues/253) [#265](https://github.com/EncryptionL/twico-ui/issues/265)

## [1.18.2](https://github.com/EncryptionL/twico-ui/compare/v1.18.1...v1.18.2) (2026-07-23)


### Bug Fixes

* **datatable:** scope the reorder grab cursor to the drag handle ([e6bc6cd](https://github.com/EncryptionL/twico-ui/commit/e6bc6cd71a4295fa25635a8a9467720133e041dd)), closes [#263](https://github.com/EncryptionL/twico-ui/issues/263)

## [1.18.1](https://github.com/EncryptionL/twico-ui/compare/v1.18.0...v1.18.1) (2026-07-23)


### Bug Fixes

* **datatable:** stop the reorder grip from clipping the selection checkbox ([096f5e8](https://github.com/EncryptionL/twico-ui/commit/096f5e8977949bc664ffcec21931c9062d831522)), closes [#261](https://github.com/EncryptionL/twico-ui/issues/261)

# [1.18.0](https://github.com/EncryptionL/twico-ui/compare/v1.17.2...v1.18.0) (2026-07-17)


### Bug Fixes

* **hooks:** copy off a secure origin via execCommand fallback ([2786e74](https://github.com/EncryptionL/twico-ui/commit/2786e7414aec19832eacb8277830f72ae935307e)), closes [#255](https://github.com/EncryptionL/twico-ui/issues/255)


### Features

* **datatable:** persist & restore view state via stateKey/initialState/onStateChange ([0830d59](https://github.com/EncryptionL/twico-ui/commit/0830d591e9bfb21395efa72ad67286326471371b)), closes [#45](https://github.com/EncryptionL/twico-ui/issues/45) [#259](https://github.com/EncryptionL/twico-ui/issues/259)

## [1.17.2](https://github.com/EncryptionL/twico-ui/compare/v1.17.1...v1.17.2) (2026-07-17)


### Bug Fixes

* **datatable:** clamp footer range + title on truncated cells/headers ([#252](https://github.com/EncryptionL/twico-ui/issues/252), [#253](https://github.com/EncryptionL/twico-ui/issues/253)) ([21a023e](https://github.com/EncryptionL/twico-ui/commit/21a023eb20aa8d05b5413ea752c18e32e15a03dc))

## [1.17.1](https://github.com/EncryptionL/twico-ui/compare/v1.17.0...v1.17.1) (2026-07-15)


### Bug Fixes

* **datatable:** batch editor survives portaled dropdowns + stands alone ([#249](https://github.com/EncryptionL/twico-ui/issues/249), [#250](https://github.com/EncryptionL/twico-ui/issues/250)) ([1b5ad91](https://github.com/EncryptionL/twico-ui/commit/1b5ad916f3a61e34f339a5a51e21bff06680cf62)), closes [#244](https://github.com/EncryptionL/twico-ui/issues/244) [#247](https://github.com/EncryptionL/twico-ui/issues/247) [#244](https://github.com/EncryptionL/twico-ui/issues/244)

# [1.17.0](https://github.com/EncryptionL/twico-ui/compare/v1.16.0...v1.17.0) (2026-07-15)


### Features

* **datatable:** batch action anchorEl + renderBatchEditCell ([#246](https://github.com/EncryptionL/twico-ui/issues/246), [#247](https://github.com/EncryptionL/twico-ui/issues/247)) ([1c84dca](https://github.com/EncryptionL/twico-ui/commit/1c84dcaa7da1d7e9f3edb7481bd1e9ad2671639f)), closes [#236](https://github.com/EncryptionL/twico-ui/issues/236)

# [1.16.0](https://github.com/EncryptionL/twico-ui/compare/v1.15.1...v1.16.0) (2026-07-15)


### Features

* **datatable:** batch editor picks columns (searchable) + showBatchEdit/batchEditFields ([#244](https://github.com/EncryptionL/twico-ui/issues/244)) ([82b8806](https://github.com/EncryptionL/twico-ui/commit/82b8806f32f08153f15653de68bdb82ea2dc7ff3)), closes [#236](https://github.com/EncryptionL/twico-ui/issues/236)

## [1.15.1](https://github.com/EncryptionL/twico-ui/compare/v1.15.0...v1.15.1) (2026-07-14)


### Bug Fixes

* **datatable:** keep pinned cells opaque in diff mode ([#242](https://github.com/EncryptionL/twico-ui/issues/242)) ([072b15e](https://github.com/EncryptionL/twico-ui/commit/072b15ea73443ad535b3f149d8b620618702b389)), closes [#239](https://github.com/EncryptionL/twico-ui/issues/239)

# [1.15.0](https://github.com/EncryptionL/twico-ui/compare/v1.14.1...v1.15.0) (2026-07-14)


### Features

* **datatable:** add `diff` mode — re-home DiffTable on the Datatable engine ([#239](https://github.com/EncryptionL/twico-ui/issues/239)) ([d7cf524](https://github.com/EncryptionL/twico-ui/commit/d7cf524e44e579318b36ead62aa13b832142cd89)), closes [#205](https://github.com/EncryptionL/twico-ui/issues/205)

## [1.14.1](https://github.com/EncryptionL/twico-ui/compare/v1.14.0...v1.14.1) (2026-07-14)


### Bug Fixes

* **styles:** input renders invisibly under React 19 hoist dedup; add Datatable external-search + renderEditCell ([#234](https://github.com/EncryptionL/twico-ui/issues/234), [#235](https://github.com/EncryptionL/twico-ui/issues/235), [#236](https://github.com/EncryptionL/twico-ui/issues/236)) ([f661ea9](https://github.com/EncryptionL/twico-ui/commit/f661ea90dab1bf4b97ee02e8f103fb44ce668f43)), closes [#232](https://github.com/EncryptionL/twico-ui/issues/232)

# [1.14.0](https://github.com/EncryptionL/twico-ui/compare/v1.13.0...v1.14.0) (2026-07-13)


### Features

* **datatable:** async/searchable "is any of" filter options via loadValueOptions ([#232](https://github.com/EncryptionL/twico-ui/issues/232)) ([2db2b32](https://github.com/EncryptionL/twico-ui/commit/2db2b3212bcda8cdea9430b6766f02a2b3dd0048)), closes [#208](https://github.com/EncryptionL/twico-ui/issues/208)

# [1.13.0](https://github.com/EncryptionL/twico-ui/compare/v1.12.0...v1.13.0) (2026-07-13)


### Features

* **data-display:** narrow-column sizing + menu gating; fix Move-menu & CardGrid sort clipping ([a4f4937](https://github.com/EncryptionL/twico-ui/commit/a4f4937d00c4c3c9be0b199c8eac98d0d60f5572)), closes [#228](https://github.com/EncryptionL/twico-ui/issues/228) [#226](https://github.com/EncryptionL/twico-ui/issues/226) [#227](https://github.com/EncryptionL/twico-ui/issues/227) [#228](https://github.com/EncryptionL/twico-ui/issues/228)

# [1.12.0](https://github.com/EncryptionL/twico-ui/compare/v1.11.1...v1.12.0) (2026-07-10)


### Bug Fixes

* a11y + consistency batch — reduced-motion, aria-current, required asterisk, Spinner tone ([#217](https://github.com/EncryptionL/twico-ui/issues/217),[#218](https://github.com/EncryptionL/twico-ui/issues/218),[#219](https://github.com/EncryptionL/twico-ui/issues/219),[#222](https://github.com/EncryptionL/twico-ui/issues/222)) ([8a4262c](https://github.com/EncryptionL/twico-ui/commit/8a4262cba3f9a40f97bc4e1b709cdedefbb72c9a)), closes [#51](https://github.com/EncryptionL/twico-ui/issues/51)


### Features

* **data-display:** add CardGrid — server-mode paginated card grid ([#204](https://github.com/EncryptionL/twico-ui/issues/204)) ([c58ba0a](https://github.com/EncryptionL/twico-ui/commit/c58ba0a11d87d6c746adb60cd950d2ece857e6b5))
* **data-display:** add DiffTable — row + field-level dataset comparison ([#205](https://github.com/EncryptionL/twico-ui/issues/205)) ([6d7f30e](https://github.com/EncryptionL/twico-ui/commit/6d7f30ef8e203b0d4e5d6da6cb5f9a613c1be66b))
* **datatable:** valueGetter, searchFields, formatted filter options ([#213](https://github.com/EncryptionL/twico-ui/issues/213),[#214](https://github.com/EncryptionL/twico-ui/issues/214),[#215](https://github.com/EncryptionL/twico-ui/issues/215)) ([ec05b74](https://github.com/EncryptionL/twico-ui/commit/ec05b745501fdd035214f34e222dbac6f2d8600f))
* **inputs:** add FilterBar — schema-driven faceted filter bar ([#203](https://github.com/EncryptionL/twico-ui/issues/203)) ([ab60176](https://github.com/EncryptionL/twico-ui/commit/ab60176087d2ae5a4ff69d1fad14b49a1d923fc6))
* **inputs:** add TimePicker + DateTimePicker for time-of-day selection ([#223](https://github.com/EncryptionL/twico-ui/issues/223)) ([e862359](https://github.com/EncryptionL/twico-ui/commit/e862359e520f77a546fbefc94a7b38cafc18f0b1))
* **inputs:** date-picker parity + size on Slider/ColorPicker/FileUpload ([#200](https://github.com/EncryptionL/twico-ui/issues/200),[#201](https://github.com/EncryptionL/twico-ui/issues/201),[#210](https://github.com/EncryptionL/twico-ui/issues/210),[#211](https://github.com/EncryptionL/twico-ui/issues/211),[#220](https://github.com/EncryptionL/twico-ui/issues/220)) ([eb59d15](https://github.com/EncryptionL/twico-ui/commit/eb59d15f4241054686348b7e0de7fe5d2bc9eb5e))
* MultiSelect async options, DateRangePicker custom presets, WithSx type ([#208](https://github.com/EncryptionL/twico-ui/issues/208),[#212](https://github.com/EncryptionL/twico-ui/issues/212),[#221](https://github.com/EncryptionL/twico-ui/issues/221)) ([8aaff89](https://github.com/EncryptionL/twico-ui/commit/8aaff89df612dbc3dcaf0cfa1f3641596de734b3))
* **pickers:** add month + year/decade view tiers to the calendar header ([#206](https://github.com/EncryptionL/twico-ui/issues/206), [#207](https://github.com/EncryptionL/twico-ui/issues/207)) ([8cf681c](https://github.com/EncryptionL/twico-ui/commit/8cf681c74da676718b97cb41486797f6387e79a0))
* Toast live-region announcements + Grid justifyItems ([#209](https://github.com/EncryptionL/twico-ui/issues/209), [#216](https://github.com/EncryptionL/twico-ui/issues/216)) ([5de96d9](https://github.com/EncryptionL/twico-ui/commit/5de96d96450d84712b0a7b9c2bfeb22f98761fa7))

## [1.11.1](https://github.com/EncryptionL/twico-ui/compare/v1.11.0...v1.11.1) (2026-07-09)


### Bug Fixes

* **datatable:** pointer cursor on the Columns-panel visibility toggle ([9d30343](https://github.com/EncryptionL/twico-ui/commit/9d303434f51c4a4131cf393e56f8534d53f0a7bb))
* **tooltip:** grow horizontally + point the arrow at the trigger ([19aa76a](https://github.com/EncryptionL/twico-ui/commit/19aa76a6ffe597d81aff00a4144182661db0971b))

# [1.11.0](https://github.com/EncryptionL/twico-ui/compare/v1.10.0...v1.11.0) (2026-07-07)


### Bug Fixes

* **app-shell:** suppress the focus ring on the tabindex=-1 skip target ([#190](https://github.com/EncryptionL/twico-ui/issues/190)) ([88fd874](https://github.com/EncryptionL/twico-ui/commit/88fd874d659115407492d7ab78997f5b88ee46fa))
* **styles:** omit CSP nonce from React 19 precedence styles ([#189](https://github.com/EncryptionL/twico-ui/issues/189)) ([c86c7e8](https://github.com/EncryptionL/twico-ui/commit/c86c7e8c09d559f1749431cc8c5075d382f6ca8f))
* **sx:** normalize box-model shorthands to longhands ([#188](https://github.com/EncryptionL/twico-ui/issues/188)) ([3807718](https://github.com/EncryptionL/twico-ui/commit/38077184aeb58cfe5e4a4989b8cacb10e6068475))


### Features

* **datatable:** expose column visibility to server mode ([#191](https://github.com/EncryptionL/twico-ui/issues/191)) ([1412c13](https://github.com/EncryptionL/twico-ui/commit/1412c135095f091557697ea04a9f700ee0b472cc))

# [1.10.0](https://github.com/EncryptionL/twico-ui/compare/v1.9.0...v1.10.0) (2026-07-05)


### Bug Fixes

* **charts:** make on-mark data labels legible on any fill colour ([f75e7e3](https://github.com/EncryptionL/twico-ui/commit/f75e7e3fdbfc69ee91a2366087dfbb3c6b25c841))


### Features

* **charts:** click handlers, selection, legend focus, crosshair, zoom & pan ([79e36dc](https://github.com/EncryptionL/twico-ui/commit/79e36dc63eb466c747914864dbff062a75238581))
* **charts:** equalize interactivity — zoom for all axis/grid charts, explode + focus-dim for the rest ([6b4fcbe](https://github.com/EncryptionL/twico-ui/commit/6b4fcbeb2cf22e80d0e83c01b7e4991a085aa19c))

# [1.9.0](https://github.com/EncryptionL/twico-ui/compare/v1.8.1...v1.9.0) (2026-07-05)


### Bug Fixes

* **docs:** update the docs version selector (was stuck at v1.3) ([94a19d9](https://github.com/EncryptionL/twico-ui/commit/94a19d9b2f601cc1a811cd791f9b7ba7c930558b))


### Features

* **charts:** ApexCharts/MUI-X-style interactivity — tooltips, hover, animation ([57d944d](https://github.com/EncryptionL/twico-ui/commit/57d944d57ba687b1bb179397a01a877c74af661f))
* **charts:** expand Chart + add 14 dedicated chart components ([18d059d](https://github.com/EncryptionL/twico-ui/commit/18d059df093b7f11cd697a52aeba37c7e03e4fc0))

## [1.8.1](https://github.com/EncryptionL/twico-ui/compare/v1.8.0...v1.8.1) (2026-07-04)


### Bug Fixes

* **security:** resolve 11 CodeQL code-scanning alerts ([7e36962](https://github.com/EncryptionL/twico-ui/commit/7e36962084bf20f0854f4ee95853ee221ee432fe))
* **security:** resolve 11 CodeQL code-scanning alerts ([#184](https://github.com/EncryptionL/twico-ui/issues/184)) ([7dc58e4](https://github.com/EncryptionL/twico-ui/commit/7dc58e42098aa17cc811d64eb27930d39efa5596))

# [1.8.0](https://github.com/EncryptionL/twico-ui/compare/v1.7.0...v1.8.0) (2026-07-04)


### Features

* **datatable:** controlled pagination and page-size state ([c5553c7](https://github.com/EncryptionL/twico-ui/commit/c5553c75bda88047f85f9f128856161f5ac5e4bb)), closes [#45](https://github.com/EncryptionL/twico-ui/issues/45)
* **inputs:** ColorPicker alpha channel + 3/8-digit hex support ([1ad249a](https://github.com/EncryptionL/twico-ui/commit/1ad249a106dcbf2c0aa1d13559dc9d5114479357)), closes [#107](https://github.com/EncryptionL/twico-ui/issues/107) [#106](https://github.com/EncryptionL/twico-ui/issues/106)
* **inputs:** optional typed date entry for DatePicker + DateRangePicker ([3530476](https://github.com/EncryptionL/twico-ui/commit/3530476ec3a1e274fc3d98201fa7f884820b2624)), closes [#105](https://github.com/EncryptionL/twico-ui/issues/105)
* **primitives:** add `sx` style-prop escape hatch (pseudo-classes, media, tokens) ([7f5e87f](https://github.com/EncryptionL/twico-ui/commit/7f5e87f94d20892ebcd7160924b787ff60ec0035)), closes [#57](https://github.com/EncryptionL/twico-ui/issues/57) [#53](https://github.com/EncryptionL/twico-ui/issues/53)
* **select:** opt-in option-list virtualization for Select/Combobox/MultiSelect ([2676fab](https://github.com/EncryptionL/twico-ui/commit/2676fab7ba81c76343c8988ce0506b5c6262cafe)), closes [#92](https://github.com/EncryptionL/twico-ui/issues/92)
* **types:** infer polymorphic props + ref from `as` on the primitives ([4bca600](https://github.com/EncryptionL/twico-ui/commit/4bca600601058517f7e084b836414842e5c77426)), closes [#55](https://github.com/EncryptionL/twico-ui/issues/55)

# [1.7.0](https://github.com/EncryptionL/twico-ui/compare/v1.6.0...v1.7.0) (2026-07-04)


### Bug Fixes

* **inputs:** keyboard navigation for the DatePicker month grid + DateRangePicker day grid ([e276b39](https://github.com/EncryptionL/twico-ui/commit/e276b39cfc5d86e9c8ab509b5ca09506879e967d)), closes [#100](https://github.com/EncryptionL/twico-ui/issues/100) [#109](https://github.com/EncryptionL/twico-ui/issues/109)
* **inputs:** trap focus + aria-modal in Date/Range/Color picker popovers ([#108](https://github.com/EncryptionL/twico-ui/issues/108)) ([feb7470](https://github.com/EncryptionL/twico-ui/commit/feb74705f61f94db3613e1041a4775b281d1d905)), closes [100/#109](https://github.com/EncryptionL/twico-ui/issues/109)


### Features

* **foundational:** Form primitive + ThemeProvider/createTheme ([fb48c3f](https://github.com/EncryptionL/twico-ui/commit/fb48c3fece3ad30bfb44a14de4de519054274045)), closes [#60](https://github.com/EncryptionL/twico-ui/issues/60) [#61](https://github.com/EncryptionL/twico-ui/issues/61)
* **foundational:** forwardRef primitives, CSP nonce, tree-shaking budgets, docs metadata ([09f6b60](https://github.com/EncryptionL/twico-ui/commit/09f6b60a0ffe5bb29faf553a39975ea7dc002b7f)), closes [#55](https://github.com/EncryptionL/twico-ui/issues/55) [#54](https://github.com/EncryptionL/twico-ui/issues/54) [#57](https://github.com/EncryptionL/twico-ui/issues/57) [#58](https://github.com/EncryptionL/twico-ui/issues/58) [#59](https://github.com/EncryptionL/twico-ui/issues/59) [#62](https://github.com/EncryptionL/twico-ui/issues/62)
* **primitives:** add VisuallyHidden, Image, Label, Anchor, Kbd, Pre, Portal + ColorSchemeScript ([0256651](https://github.com/EncryptionL/twico-ui/commit/02566512779de5520b98b954de15e5ffcb08bb0a)), closes [#52](https://github.com/EncryptionL/twico-ui/issues/52) [#56](https://github.com/EncryptionL/twico-ui/issues/56)

# [1.6.0](https://github.com/EncryptionL/twico-ui/compare/v1.5.0...v1.6.0) (2026-07-04)


### Bug Fixes

* **data-display:** List/Table/Pagination a11y — roles, names, empty/loading states ([2dce9ad](https://github.com/EncryptionL/twico-ui/commit/2dce9ada5bcbc8e528de68ab592d06e3432aeb0a)), closes [#123](https://github.com/EncryptionL/twico-ui/issues/123) [#124](https://github.com/EncryptionL/twico-ui/issues/124) [#125](https://github.com/EncryptionL/twico-ui/issues/125) [#126](https://github.com/EncryptionL/twico-ui/issues/126) [#127](https://github.com/EncryptionL/twico-ui/issues/127) [#128](https://github.com/EncryptionL/twico-ui/issues/128) [#129](https://github.com/EncryptionL/twico-ui/issues/129) [#123](https://github.com/EncryptionL/twico-ui/issues/123) [#124](https://github.com/EncryptionL/twico-ui/issues/124) [#125](https://github.com/EncryptionL/twico-ui/issues/125) [#126](https://github.com/EncryptionL/twico-ui/issues/126) [#127](https://github.com/EncryptionL/twico-ui/issues/127) [#128](https://github.com/EncryptionL/twico-ui/issues/128) [#129](https://github.com/EncryptionL/twico-ui/issues/129)
* **inputs:** Currency/CurrencyField numeric correctness + readOnly/disabled states ([7f27219](https://github.com/EncryptionL/twico-ui/commit/7f27219275f139c3d58b33b7d17f49d81792f7e6)), closes [#63](https://github.com/EncryptionL/twico-ui/issues/63) [#64](https://github.com/EncryptionL/twico-ui/issues/64) [#65](https://github.com/EncryptionL/twico-ui/issues/65) [#66](https://github.com/EncryptionL/twico-ui/issues/66) [#67](https://github.com/EncryptionL/twico-ui/issues/67) [#73](https://github.com/EncryptionL/twico-ui/issues/73)
* **navigation,data-display:** Breadcrumb inert crumbs + Card header actions slot ([8979150](https://github.com/EncryptionL/twico-ui/commit/897915010d3163c027a9f7837607c0fbfccb1246)), closes [#46](https://github.com/EncryptionL/twico-ui/issues/46) [#50](https://github.com/EncryptionL/twico-ui/issues/50)
* **overlay,feedback:** overlay a11y — focus traps, inert, scroll-lock, tooltip, menu, toast ([21d2d3b](https://github.com/EncryptionL/twico-ui/commit/21d2d3b217f082a50c1751c3e7a0f5b3183adbff)), closes [#48](https://github.com/EncryptionL/twico-ui/issues/48) [#111](https://github.com/EncryptionL/twico-ui/issues/111) [#112](https://github.com/EncryptionL/twico-ui/issues/112) [#113](https://github.com/EncryptionL/twico-ui/issues/113) [#114](https://github.com/EncryptionL/twico-ui/issues/114) [#115](https://github.com/EncryptionL/twico-ui/issues/115) [#116](https://github.com/EncryptionL/twico-ui/issues/116) [#117](https://github.com/EncryptionL/twico-ui/issues/117) [#118](https://github.com/EncryptionL/twico-ui/issues/118) [#119](https://github.com/EncryptionL/twico-ui/issues/119) [#120](https://github.com/EncryptionL/twico-ui/issues/120)


### Features

* **datatable:** customizable empty state, per-column reorderable, tooltip actions, grid roles ([37adbfa](https://github.com/EncryptionL/twico-ui/commit/37adbfa45903391f8de00c6e9b3b1af2e967ac99)), closes [#45](https://github.com/EncryptionL/twico-ui/issues/45) [#44](https://github.com/EncryptionL/twico-ui/issues/44) [#49](https://github.com/EncryptionL/twico-ui/issues/49) [#51](https://github.com/EncryptionL/twico-ui/issues/51) [#121](https://github.com/EncryptionL/twico-ui/issues/121) [#122](https://github.com/EncryptionL/twico-ui/issues/122)
* **inputs:** FileUpload validation, picker bounds/a11y (Date/Range/Color) ([15b28e7](https://github.com/EncryptionL/twico-ui/commit/15b28e7176077d553afe75a32834037988322580)), closes [#100](https://github.com/EncryptionL/twico-ui/issues/100) [#109](https://github.com/EncryptionL/twico-ui/issues/109) [#105](https://github.com/EncryptionL/twico-ui/issues/105) [#106](https://github.com/EncryptionL/twico-ui/issues/106) [#108](https://github.com/EncryptionL/twico-ui/issues/108) [#101](https://github.com/EncryptionL/twico-ui/issues/101) [#102](https://github.com/EncryptionL/twico-ui/issues/102) [#103](https://github.com/EncryptionL/twico-ui/issues/103) [#104](https://github.com/EncryptionL/twico-ui/issues/104) [#107](https://github.com/EncryptionL/twico-ui/issues/107) [#110](https://github.com/EncryptionL/twico-ui/issues/110)
* **inputs:** RadioGroup + native required, name warnings, checkbox indeterminate sync ([f1df662](https://github.com/EncryptionL/twico-ui/commit/f1df66217f274507c5e4e8853e1355d7a978bbae)), closes [#74](https://github.com/EncryptionL/twico-ui/issues/74) [#76](https://github.com/EncryptionL/twico-ui/issues/76) [#77](https://github.com/EncryptionL/twico-ui/issues/77) [#85](https://github.com/EncryptionL/twico-ui/issues/85)
* **inputs:** Rating fractional fill, read-only role=img, clearable + clean formatting ([f3cfd6c](https://github.com/EncryptionL/twico-ui/commit/f3cfd6cb16169debdfd303c9167d282d2462da1a)), closes [#78](https://github.com/EncryptionL/twico-ui/issues/78) [#79](https://github.com/EncryptionL/twico-ui/issues/79) [#83](https://github.com/EncryptionL/twico-ui/issues/83) [#87](https://github.com/EncryptionL/twico-ui/issues/87)
* **inputs:** Select/Combobox/MultiSelect — a11y, async, form, disabled options, caps ([2ba152d](https://github.com/EncryptionL/twico-ui/commit/2ba152d6f9a799284ac783d9495a128d36a376ac)), closes [#90](https://github.com/EncryptionL/twico-ui/issues/90) [#91](https://github.com/EncryptionL/twico-ui/issues/91) [#89](https://github.com/EncryptionL/twico-ui/issues/89) [#96](https://github.com/EncryptionL/twico-ui/issues/96) [#47](https://github.com/EncryptionL/twico-ui/issues/47) [#97](https://github.com/EncryptionL/twico-ui/issues/97) [#88](https://github.com/EncryptionL/twico-ui/issues/88) [#94](https://github.com/EncryptionL/twico-ui/issues/94) [#95](https://github.com/EncryptionL/twico-ui/issues/95) [#98](https://github.com/EncryptionL/twico-ui/issues/98) [#99](https://github.com/EncryptionL/twico-ui/issues/99) [#92](https://github.com/EncryptionL/twico-ui/issues/92) [#47](https://github.com/EncryptionL/twico-ui/issues/47) [#88](https://github.com/EncryptionL/twico-ui/issues/88) [#89](https://github.com/EncryptionL/twico-ui/issues/89) [#90](https://github.com/EncryptionL/twico-ui/issues/90) [#91](https://github.com/EncryptionL/twico-ui/issues/91) [#93](https://github.com/EncryptionL/twico-ui/issues/93) [#94](https://github.com/EncryptionL/twico-ui/issues/94) [#95](https://github.com/EncryptionL/twico-ui/issues/95) [#96](https://github.com/EncryptionL/twico-ui/issues/96) [#97](https://github.com/EncryptionL/twico-ui/issues/97) [#98](https://github.com/EncryptionL/twico-ui/issues/98) [#99](https://github.com/EncryptionL/twico-ui/issues/99)
* **inputs:** Slider range mode, keyboard/precision/a11y fixes + form submission ([308b035](https://github.com/EncryptionL/twico-ui/commit/308b035f443fb986ef04b29b918c5b0dfc9bac5f)), closes [#75](https://github.com/EncryptionL/twico-ui/issues/75) [#80](https://github.com/EncryptionL/twico-ui/issues/80) [#81](https://github.com/EncryptionL/twico-ui/issues/81) [#82](https://github.com/EncryptionL/twico-ui/issues/82) [#84](https://github.com/EncryptionL/twico-ui/issues/84) [#86](https://github.com/EncryptionL/twico-ui/issues/86)
* **inputs:** Textarea autosize + ref, char counter, Input addons, Field/aria wiring ([044050e](https://github.com/EncryptionL/twico-ui/commit/044050e35b1cb9d2ee5b323e5efb9d7b1e1c4e2f)), closes [#68](https://github.com/EncryptionL/twico-ui/issues/68) [#69](https://github.com/EncryptionL/twico-ui/issues/69) [#70](https://github.com/EncryptionL/twico-ui/issues/70) [#71](https://github.com/EncryptionL/twico-ui/issues/71) [#72](https://github.com/EncryptionL/twico-ui/issues/72)

# [1.5.0](https://github.com/EncryptionL/twico-ui/compare/v1.4.0...v1.5.0) (2026-07-04)


### Bug Fixes

* **accordion:** heading-wrapped triggers, roving keyboard nav, per-item disabled ([b95018e](https://github.com/EncryptionL/twico-ui/commit/b95018e7521b975f76d0238a626778de967f158c)), closes [#147](https://github.com/EncryptionL/twico-ui/issues/147) [#146](https://github.com/EncryptionL/twico-ui/issues/146) [#148](https://github.com/EncryptionL/twico-ui/issues/148) [#146](https://github.com/EncryptionL/twico-ui/issues/146) [#147](https://github.com/EncryptionL/twico-ui/issues/147) [#148](https://github.com/EncryptionL/twico-ui/issues/148)
* **carousel:** keyboard nav, reduced-motion pause, accessible name, live region ([3046ca7](https://github.com/EncryptionL/twico-ui/commit/3046ca7976e6d5890048c4c01413291419279c92)), closes [#153](https://github.com/EncryptionL/twico-ui/issues/153) [#154](https://github.com/EncryptionL/twico-ui/issues/154) [#155](https://github.com/EncryptionL/twico-ui/issues/155) [#156](https://github.com/EncryptionL/twico-ui/issues/156) [#153](https://github.com/EncryptionL/twico-ui/issues/153) [#154](https://github.com/EncryptionL/twico-ui/issues/154) [#155](https://github.com/EncryptionL/twico-ui/issues/155) [#156](https://github.com/EncryptionL/twico-ui/issues/156)
* **feedback:** a11y names/live-regions for Alert, Progress, and Skeleton ([09c1e3f](https://github.com/EncryptionL/twico-ui/commit/09c1e3f48edca8995b222ab47af1a54a77bb0aa7)), closes [#157](https://github.com/EncryptionL/twico-ui/issues/157) [#158](https://github.com/EncryptionL/twico-ui/issues/158) [#159](https://github.com/EncryptionL/twico-ui/issues/159) [#164](https://github.com/EncryptionL/twico-ui/issues/164) [#157](https://github.com/EncryptionL/twico-ui/issues/157) [#158](https://github.com/EncryptionL/twico-ui/issues/158) [#159](https://github.com/EncryptionL/twico-ui/issues/159) [#164](https://github.com/EncryptionL/twico-ui/issues/164)
* **layout:** AppShell skip-to-content link + Divider labeled orientation ([ecf6c9e](https://github.com/EncryptionL/twico-ui/commit/ecf6c9e084f2d487c032461b5b58bebb4556f2e7)), closes [#134](https://github.com/EncryptionL/twico-ui/issues/134) [#151](https://github.com/EncryptionL/twico-ui/issues/151) [#134](https://github.com/EncryptionL/twico-ui/issues/134) [#151](https://github.com/EncryptionL/twico-ui/issues/151)
* **navigation,data-display:** APG semantics for TreeView, Stepper, Kanban ([585aad0](https://github.com/EncryptionL/twico-ui/commit/585aad0feac0b9092036cbbaed52e4421f5b0bbc)), closes [#132](https://github.com/EncryptionL/twico-ui/issues/132) [#133](https://github.com/EncryptionL/twico-ui/issues/133) [#135](https://github.com/EncryptionL/twico-ui/issues/135) [#130](https://github.com/EncryptionL/twico-ui/issues/130) [#131](https://github.com/EncryptionL/twico-ui/issues/131) [#130](https://github.com/EncryptionL/twico-ui/issues/130) [#131](https://github.com/EncryptionL/twico-ui/issues/131) [#132](https://github.com/EncryptionL/twico-ui/issues/132) [#133](https://github.com/EncryptionL/twico-ui/issues/133) [#135](https://github.com/EncryptionL/twico-ui/issues/135)
* **navigation:** Sidebar/Navbar landmark names, list semantics, toggle state ([dda6345](https://github.com/EncryptionL/twico-ui/commit/dda63459bfc10805f7e238bc84fe4792bc794243)), closes [#139](https://github.com/EncryptionL/twico-ui/issues/139) [#140](https://github.com/EncryptionL/twico-ui/issues/140) [#140](https://github.com/EncryptionL/twico-ui/issues/140) [#141](https://github.com/EncryptionL/twico-ui/issues/141) [#139](https://github.com/EncryptionL/twico-ui/issues/139) [#140](https://github.com/EncryptionL/twico-ui/issues/140) [#141](https://github.com/EncryptionL/twico-ui/issues/141)
* **tokens:** raise solid warning/info and focus-ring contrast to WCAG floors ([240a8cf](https://github.com/EncryptionL/twico-ui/commit/240a8cfcf76f030810cbcfe6140fe9d2ae5be543)), closes [#176](https://github.com/EncryptionL/twico-ui/issues/176) [#178](https://github.com/EncryptionL/twico-ui/issues/178)


### Features

* **chart:** hidden data-table alternative + generic series-key typing ([dd789c6](https://github.com/EncryptionL/twico-ui/commit/dd789c6df1aac21e1313e541f56ebdb14a4920e4)), closes [#160](https://github.com/EncryptionL/twico-ui/issues/160) [#166](https://github.com/EncryptionL/twico-ui/issues/166) [#160](https://github.com/EncryptionL/twico-ui/issues/160) [#166](https://github.com/EncryptionL/twico-ui/issues/166)
* **data-display,typography:** Tag/Avatar a11y labels + Code block/copyable ([6e1bdf1](https://github.com/EncryptionL/twico-ui/commit/6e1bdf10516de0fbc945a95787b10a119e8bd65c)), closes [#161](https://github.com/EncryptionL/twico-ui/issues/161) [#162](https://github.com/EncryptionL/twico-ui/issues/162) [#163](https://github.com/EncryptionL/twico-ui/issues/163) [#161](https://github.com/EncryptionL/twico-ui/issues/161) [#162](https://github.com/EncryptionL/twico-ui/issues/162) [#163](https://github.com/EncryptionL/twico-ui/issues/163)
* **datatable,inputs:** generic Datatable<T>, exported filter operator types, Currency onChange docs ([54050d3](https://github.com/EncryptionL/twico-ui/commit/54050d3f292a9098080fa5c180ef1b7d43f8c6df)), closes [#165](https://github.com/EncryptionL/twico-ui/issues/165) [#174](https://github.com/EncryptionL/twico-ui/issues/174) [#172](https://github.com/EncryptionL/twico-ui/issues/172) [#165](https://github.com/EncryptionL/twico-ui/issues/165) [#172](https://github.com/EncryptionL/twico-ui/issues/172) [#174](https://github.com/EncryptionL/twico-ui/issues/174)
* dev-only deprecation warnings + removal targets for legacy props ([8fd691d](https://github.com/EncryptionL/twico-ui/commit/8fd691d617c1ca43a4ecf40be0825b53b8889411)), closes [#170](https://github.com/EncryptionL/twico-ui/issues/170)
* **hooks:** extract useFocusTrap + usePortal, refactor overlays onto them ([b6c4277](https://github.com/EncryptionL/twico-ui/commit/b6c427717e3d4bcaf26265e22c34ec4af83654f3)), closes [#177](https://github.com/EncryptionL/twico-ui/issues/177)
* **hooks:** SSR-safe useMediaQuery, controllable-state warning, null-safe ref types ([309e4f4](https://github.com/EncryptionL/twico-ui/commit/309e4f40fdc2c0d6f1ea101419e354bda88f7b7b)), closes [#175](https://github.com/EncryptionL/twico-ui/issues/175) [#179](https://github.com/EncryptionL/twico-ui/issues/179) [#173](https://github.com/EncryptionL/twico-ui/issues/173) [#173](https://github.com/EncryptionL/twico-ui/issues/173) [#175](https://github.com/EncryptionL/twico-ui/issues/175) [#179](https://github.com/EncryptionL/twico-ui/issues/179)
* **menu:** accessible popup name + href menu items (real anchors) ([d05143d](https://github.com/EncryptionL/twico-ui/commit/d05143d0a36543d24f89b96d25869f48533bbba0)), closes [#142](https://github.com/EncryptionL/twico-ui/issues/142) [#167](https://github.com/EncryptionL/twico-ui/issues/167) [#142](https://github.com/EncryptionL/twico-ui/issues/142) [#167](https://github.com/EncryptionL/twico-ui/issues/167)
* **sidebar:** add off-canvas overlay drawer mode with backdrop, focus trap and Escape-to-close ([c6007b0](https://github.com/EncryptionL/twico-ui/commit/c6007b086ce6bd4acb9027bde14bc1380f5cc6b7)), closes [#177](https://github.com/EncryptionL/twico-ui/issues/177) [#138](https://github.com/EncryptionL/twico-ui/issues/138)
* **tabs:** overflow scroll, disabled items, ReactNode counts ([02f7350](https://github.com/EncryptionL/twico-ui/commit/02f735008f6d08101b73669133a66322fd2903b7)), closes [#136](https://github.com/EncryptionL/twico-ui/issues/136) [#137](https://github.com/EncryptionL/twico-ui/issues/137) [#171](https://github.com/EncryptionL/twico-ui/issues/171) [#136](https://github.com/EncryptionL/twico-ui/issues/136) [#137](https://github.com/EncryptionL/twico-ui/issues/137) [#171](https://github.com/EncryptionL/twico-ui/issues/171)
* **types:** export shared tone unions, Option/OptionGroup, and widen polymorphic as ([87b2a58](https://github.com/EncryptionL/twico-ui/commit/87b2a5810bd59cd5d76ca5e994a6cbfa5d1848d3)), closes [#169](https://github.com/EncryptionL/twico-ui/issues/169) [#168](https://github.com/EncryptionL/twico-ui/issues/168) [#143](https://github.com/EncryptionL/twico-ui/issues/143) [#143](https://github.com/EncryptionL/twico-ui/issues/143) [#168](https://github.com/EncryptionL/twico-ui/issues/168) [#169](https://github.com/EncryptionL/twico-ui/issues/169)
* **typography,layout:** truncate/lineClamp, Text inherit, Heading sizes, Stack padding, responsive Grid ([40e2097](https://github.com/EncryptionL/twico-ui/commit/40e2097e4d74ef05dccec2125a146db7c91297a6)), closes [#144](https://github.com/EncryptionL/twico-ui/issues/144) [#152](https://github.com/EncryptionL/twico-ui/issues/152) [#150](https://github.com/EncryptionL/twico-ui/issues/150) [#145](https://github.com/EncryptionL/twico-ui/issues/145) [#149](https://github.com/EncryptionL/twico-ui/issues/149) [#144](https://github.com/EncryptionL/twico-ui/issues/144) [#145](https://github.com/EncryptionL/twico-ui/issues/145) [#149](https://github.com/EncryptionL/twico-ui/issues/149) [#150](https://github.com/EncryptionL/twico-ui/issues/150) [#152](https://github.com/EncryptionL/twico-ui/issues/152)

# [1.4.0](https://github.com/EncryptionL/twico-ui/compare/v1.3.2...v1.4.0) (2026-06-28)


### Bug Fixes

* **security:** resolve all CodeQL code-scanning alerts ([1c90991](https://github.com/EncryptionL/twico-ui/commit/1c909910d5bd34d24c715192e95e2b345d0c9feb))


### Features

* **datatable:** opt-in toolbar tools, comfortable default density, column count ([d989963](https://github.com/EncryptionL/twico-ui/commit/d989963be436154e599d748203d0484c04619490))

## [1.3.2](https://github.com/EncryptionL/twico-ui/compare/v1.3.1...v1.3.2) (2026-06-25)


### Bug Fixes

* **sidebar:** don't clip a wide brand mark in the collapsed rail ([6c019ac](https://github.com/EncryptionL/twico-ui/commit/6c019aceabba14ee1856ddbb88566096dd7f8d94))

## [1.3.1](https://github.com/EncryptionL/twico-ui/compare/v1.3.0...v1.3.1) (2026-06-25)


### Bug Fixes

* **sidebar:** smoother collapse/expand animation ([f92bbc8](https://github.com/EncryptionL/twico-ui/commit/f92bbc8ad818fef5e3bec030c26863df49d8bdda))

# [1.3.0](https://github.com/EncryptionL/twico-ui/compare/v1.2.0...v1.3.0) (2026-06-24)


### Features

* **icons:** add 31 brand icons to twico-ui/icons + Icons docs page ([348aff2](https://github.com/EncryptionL/twico-ui/commit/348aff22204188fb1bde06d53eb3913d91998d5d))
* **site:** add documentation version selector ([8669044](https://github.com/EncryptionL/twico-ui/commit/86690442b564fda427a90c4e7a60e894b64b8319))

# [1.2.0](https://github.com/EncryptionL/twico-ui/compare/v1.1.0...v1.2.0) (2026-06-24)


### Features

* **icons:** add twico-ui/icons — re-export the full Lucide set (optional peer) ([c76fa22](https://github.com/EncryptionL/twico-ui/commit/c76fa224bd1fe57daec80def3deac01b78f87f3c))

# [1.1.0](https://github.com/EncryptionL/twico-ui/compare/v1.0.2...v1.1.0) (2026-06-24)


### Features

* **layout:** add AppShell — full-height sidebar + topbar + content frame ([8db4fd9](https://github.com/EncryptionL/twico-ui/commit/8db4fd9df2ec9bafaf3c1b4b54be7e719920d9de))

## [1.0.2](https://github.com/EncryptionL/twico-ui/compare/v1.0.1...v1.0.2) (2026-06-24)


### Bug Fixes

* **examples:** full-height dashboard shell + bottom-placed topbar tooltips ([402703b](https://github.com/EncryptionL/twico-ui/commit/402703b7ea77b0fef90cbaa4f55193703c5cb785))
* **menu:** stack title and subtitle in the menu/avatar-menu header ([ae49019](https://github.com/EncryptionL/twico-ui/commit/ae49019c3a762108c169f9227d335cc1cfd30770))

## [1.0.1](https://github.com/EncryptionL/twico-ui/compare/v1.0.0...v1.0.1) (2026-06-24)


### Bug Fixes

* **examples:** render reports content in a Client Component ([e0d9c12](https://github.com/EncryptionL/twico-ui/commit/e0d9c12ca7d22efbbfeb58a253daa7dc5884b111))
* **ssr:** render scoped component styles into the SSR output (no FOUC) ([0fce412](https://github.com/EncryptionL/twico-ui/commit/0fce4125b59590f0570926e77b70dbe0cb69f1bf))

# [1.0.0](https://github.com/EncryptionL/twico-ui/compare/v0.1.0...v1.0.0) (2026-06-19)


* feat(api)!: unify the breaking API cleanups (Table, Button, Drawer, TreeView) ([862635d](https://github.com/EncryptionL/twico-ui/commit/862635d086a25b56844d3b9e8740a29e401f3df9))
* feat(iconbutton)!: tone × variant split to match Button (consistency) ([86728e3](https://github.com/EncryptionL/twico-ui/commit/86728e3c837b4c29ba32cfddaa68825d572d397d))


### Bug Fixes

* Box applies padding/margin props; CurrencyField styles work standalone ([00207aa](https://github.com/EncryptionL/twico-ui/commit/00207aa6097b9214c8371329c599b4c76e6fc25f))
* **button:** loading spinner no longer overlaps the label ([fc8c2b5](https://github.com/EncryptionL/twico-ui/commit/fc8c2b52403e2a7c8ba4d92e4806cdfe7176744e))
* **components:** low-priority tail QA items + commit interaction-sweep harness ([0402e1a](https://github.com/EncryptionL/twico-ui/commit/0402e1a11c3ba6c76cb6d8569272252bc79c2f9d))
* **components:** QA hardening pass — overlay clipping, a11y, RTL, edge cases ([2a6c761](https://github.com/EncryptionL/twico-ui/commit/2a6c7619d2a64f2d26073c4b057f326d2ffc73fd))
* **components:** QA Phase-2 — nav semantics, a11y, RTL, modal scroll-lock, edge cases ([3df77c9](https://github.com/EncryptionL/twico-ui/commit/3df77c93749d9ba05655f785357f3a012a0545f5))
* **components:** resolve pre-publish audit bugs across inputs, overlays, data-display & hooks ([c3a0ac6](https://github.com/EncryptionL/twico-ui/commit/c3a0ac6520e9421166eb93c110c67a583ffc09f2))
* **datatable:** close sibling overlays on menu open + widen filter value ([cffd1a0](https://github.com/EncryptionL/twico-ui/commit/cffd1a0d631a27ab15ac4fd4688b3e0435091190))
* **datatable:** give the Export split-button a tooltip ([fca24ea](https://github.com/EncryptionL/twico-ui/commit/fca24ea8995a63ee66c3374714ba233a4853350b))
* **datatable:** id-less row keying, pivot select clipping, invalid chevron path ([056b30b](https://github.com/EncryptionL/twico-ui/commit/056b30bf6442d2778e48a8b210320468d9d0c6b5))
* **datatable:** keep pinned editable cells sticky so columns stay aligned ([e84bfb9](https://github.com/EncryptionL/twico-ui/commit/e84bfb9ac774c4cecdf212b6a3dcc62ec4a388ff))
* **datatable:** keep the row-number column's ⋮ menu button inside the gutter ([344e033](https://github.com/EncryptionL/twico-ui/commit/344e0331e6add947d90a4f6d29b2ef4b89ab77a0))
* **datatable:** label the auto-added pin actions column "Actions" ([f21993c](https://github.com/EncryptionL/twico-ui/commit/f21993cc156ee5d34a3dc919a75fa28bb6a50dd4))
* **datatable:** never overflow a flex/grid container ([78d2882](https://github.com/EncryptionL/twico-ui/commit/78d2882e0a8008d2c4a89f982c5ba3822501579c))
* **datatable:** portal the filter / rows-per-page / cell-editor selects ([133612a](https://github.com/EncryptionL/twico-ui/commit/133612ab08c8e2929c855a923c6bdfd6679d36d9))
* **datatable:** responsive toolbar — collapse to icons on narrow grids ([1204883](https://github.com/EncryptionL/twico-ui/commit/12048832e9219dcb445fafa438ec4721a65489a4))
* **datatable:** rowPinning adds a row ⋮ menu when there's no actions column ([a3551cb](https://github.com/EncryptionL/twico-ui/commit/a3551cbff24d9e25cbdf2d0359e641aefcb030f1))
* **datatable:** RTL support — logical pinned offsets, pivot borders, edge shadows (deferred bucket 2/2) ([f2f1531](https://github.com/EncryptionL/twico-ui/commit/f2f1531bb1fd0f997cf488cd7e0e77fbed12c5e4))
* **datatable:** stop toolbar tooltips being clipped by the grid border ([cf072fb](https://github.com/EncryptionL/twico-ui/commit/cf072fbfcccfd8bfd3dc3d0a05b528f806c3b7d0))
* **datatable:** track floating popovers on scroll; close batch editor when empty ([5e4b4e5](https://github.com/EncryptionL/twico-ui/commit/5e4b4e5bdd3747ffad780eca9520fd9ae78ed6a7))
* dual-package exports so JS and TS resolve in ESM and CJS ([b120ede](https://github.com/EncryptionL/twico-ui/commit/b120ede083fce2289f7c17329960ab4de2381a06))
* inject component styles before paint to remove the FOUC ([d8ab230](https://github.com/EncryptionL/twico-ui/commit/d8ab230406f7a2ec3b00f5680827ff16aed282b7))
* **inputs:** anchor portaled picker popovers to their trigger (not far-left) ([d06e685](https://github.com/EncryptionL/twico-ui/commit/d06e685624314abda451d53b6f9d43e80d938970))
* **inputs:** portal all dropdown/popover overlays so they never clip ([5e00499](https://github.com/EncryptionL/twico-ui/commit/5e00499aa2b60dfa55a1a846227598d24464c019))
* keep loading indicators animating under reduced motion ([36b78a6](https://github.com/EncryptionL/twico-ui/commit/36b78a61a1119c84e5fb3f75b7563019859965c1))
* keep useColorScheme instances in sync across the app and tabs ([c6f0f93](https://github.com/EncryptionL/twico-ui/commit/c6f0f937495450da4139b3a69b55f9d1ceab1217))
* **motion:** keep loading spinners animating under prefers-reduced-motion ([c0f125c](https://github.com/EncryptionL/twico-ui/commit/c0f125ce801d961e1d7324b4d12cb4091066e61c))
* **navbar:** brand is no longer a hardcoded href="#" anchor ([35a67e8](https://github.com/EncryptionL/twico-ui/commit/35a67e88c38b1f1a610b8b0ab82f8df605b693a5))
* **overlay:** focus management + side-placement positioning (deferred bucket 1/2) ([bb662f7](https://github.com/EncryptionL/twico-ui/commit/bb662f7aa4472d170efe09196652cfbb25bc83ec))
* sanitize consumer href schemes in Breadcrumb/Navbar/Sidebar/List ([2a077a7](https://github.com/EncryptionL/twico-ui/commit/2a077a78d4821b80334a28d658ac821447e6b68b))
* security, a11y, customizability fixes across all components from full audit ([7e3b1d3](https://github.com/EncryptionL/twico-ui/commit/7e3b1d396597e0fc64d39bed0abdd096a5de4db0)), closes [#fff](https://github.com/EncryptionL/twico-ui/issues/fff)
* show a letter fallback for collapsed sidebar items without an icon ([07c6476](https://github.com/EncryptionL/twico-ui/commit/07c6476b9c04c14ac6b0c3ba96ac1d7e543ba0be))
* **site:** actually contain wide demos in every LiveExample (incl. variations) ([5af81ed](https://github.com/EncryptionL/twico-ui/commit/5af81ed23e69a3abe5d4c164ceaa66df57af70c8))
* **site:** center live-example previews ([fd1f2f3](https://github.com/EncryptionL/twico-ui/commit/fd1f2f3faf6f1cc8c337f6274d6ec7b6cca1127b))
* **site:** client-side navigation no longer needs a manual refresh ([12efa0f](https://github.com/EncryptionL/twico-ui/commit/12efa0f388c0b1900543a4d5fb38c99a68136338))
* **site:** contain wide demos + list lazy-loaded variations in the on-this-page TOC ([30dcdb1](https://github.com/EncryptionL/twico-ui/commit/30dcdb1f1808069b556fd82d4661e3115d03231f))
* **site:** correct stale '60 components' claims on the home page to 59 ([9bdd772](https://github.com/EncryptionL/twico-ui/commit/9bdd7721fd2a1925438cdcdc06a714afdbc7694f))
* **site:** dark-mode demo uses useColorScheme (smooth, in sync) ([9fc94e3](https://github.com/EncryptionL/twico-ui/commit/9fc94e3a60671b391e88cbf3047941c3f9f526d2))
* **site:** demo a spinner inside a Button ([f7ee784](https://github.com/EncryptionL/twico-ui/commit/f7ee7848c480366f8520e6adedaab3e495db7e34))
* **site:** give live-demo wrappers a definite width ([f5636a1](https://github.com/EncryptionL/twico-ui/commit/f5636a19ba61f7b932d4edb2a3a597515e05b8de))
* **site:** keep code blocks left-aligned in centered contexts ([52f70e9](https://github.com/EncryptionL/twico-ui/commit/52f70e91cfa65f813477f735f33cb40053e5e141))
* **site:** keep the code block's scrollbar dark in light mode ([fb16201](https://github.com/EncryptionL/twico-ui/commit/fb16201409217bad26548ed2c917bbb66b60c473)), closes [#0b1021](https://github.com/EncryptionL/twico-ui/issues/0b1021)
* **site:** make the JS/TS code toggle's active state obvious ([3355994](https://github.com/EncryptionL/twico-ui/commit/33559949a96bbaeb4e5eee607f11e4b1ceabe103))
* **site:** props table layout so descriptions aren't cut off ([e53225f](https://github.com/EncryptionL/twico-ui/commit/e53225f622c8a3e70ccef214bbb5e83c3b87ba75))
* **site:** restore spacing between elements in live example previews ([f42fa50](https://github.com/EncryptionL/twico-ui/commit/f42fa50fcbb9779cb048662acfcabca80809b629))
* **site:** smooth in-page scroll, TOC spacing, refined Prev/Next pager ([d25294e](https://github.com/EncryptionL/twico-ui/commit/d25294e514e85c587f13ccf5316115a6f58cac03))
* **site:** theme demo triggers, self-host avatar, dogfood library hooks ([2e9f5a3](https://github.com/EncryptionL/twico-ui/commit/2e9f5a34b4a1150bd621182924c57ec4cdbc1ab8))
* **tabs,table:** re-measure indicator on font load; sticky-header z-index ([1c213a5](https://github.com/EncryptionL/twico-ui/commit/1c213a5bc72e0a83d554fa852c56d6d86ed1974e))
* theme native UI in dark mode + re-theme instantly on toggle ([3144b60](https://github.com/EncryptionL/twico-ui/commit/3144b6004dd35f633d838420e31c01d65457e82f))
* Timeline rail connects the dots; Spinner inherits currentColor ([fbc0feb](https://github.com/EncryptionL/twico-ui/commit/fbc0febf8ba618fd06f4204267cc9772331b146c))


### Features

* add a hooks API ([2b24b28](https://github.com/EncryptionL/twico-ui/commit/2b24b287e0b73307b5873c20f6ab2a2a1754e7cd))
* add Box and Code primitives ([7e93331](https://github.com/EncryptionL/twico-ui/commit/7e93331ce70713f584d51123bfdc84d7c2313ad1))
* add layout & typography primitives (Stack, Grid, Container, Heading, Text) ([3b30372](https://github.com/EncryptionL/twico-ui/commit/3b303724fb83ae93f006ec554e6c52881040494e))
* additive component features (size/variant/orientation extensions + API aliases) ([0ce5185](https://github.com/EncryptionL/twico-ui/commit/0ce51856e7ff477e424a9a85a41784ade832f128))
* **card:** add fullHeight prop for equal-height grid cards ([e0eb511](https://github.com/EncryptionL/twico-ui/commit/e0eb5119d63d6bc7684c8560eeff188fb0ae6d63))
* **colors:** add twico-ui/colors export + Material-UI-style Color docs page ([ace538f](https://github.com/EncryptionL/twico-ui/commit/ace538f15dd077c6b168f1109f4f5026b2f23ac9))
* **colors:** complete emerald/amber/rose/sky to full 50–950 ramps ([9e9f534](https://github.com/EncryptionL/twico-ui/commit/9e9f5345513e56e89c201769095d203a87c10a0e))
* **components:** library-wide tone × variant axis (additive) ([2ae0f37](https://github.com/EncryptionL/twico-ui/commit/2ae0f379ff418e202e0a6b70ac09efaa30af32cc))
* **components:** uncontrolled support for Stepper/TreeView/Menu/Popover + typed anchor props ([dcef1e2](https://github.com/EncryptionL/twico-ui/commit/dcef1e215be34cf2c766e85bd736fe677ec7c15c))
* **datatable:** add a "Wrap text" toggle to the column menu ([940f542](https://github.com/EncryptionL/twico-ui/commit/940f5424f8388ca58bddea906369376ff8725f12))
* **datatable:** add an auto-numbering row column (rowNumbers) ([de7393b](https://github.com/EncryptionL/twico-ui/commit/de7393ba225e9177915f5afd97a11f915f7b1ca5))
* **datatable:** double-click a column's resize handle to auto-fit its width ([b488bdd](https://github.com/EncryptionL/twico-ui/commit/b488bddc317d24570b23be51c461e5d3284f58e4))
* **datatable:** export Excel as a real .xlsx (OOXML), not legacy .xls ([a748574](https://github.com/EncryptionL/twico-ui/commit/a748574f3314c6ea343679cbf724e72e986f9494))
* **datatable:** export only CSV and Excel (remove TSV and JSON) ([8f2fddb](https://github.com/EncryptionL/twico-ui/commit/8f2fddbafdbcb37f3c0ed3d96f6b5567aeb58bd1))
* **datatable:** export runDatatableQuery for server-mode backends ([7f2766d](https://github.com/EncryptionL/twico-ui/commit/7f2766da895b300ce901971da8a78188f0a47a86))
* **datatable:** keyboard column reorder via the header menu ([bd2ba65](https://github.com/EncryptionL/twico-ui/commit/bd2ba655624d52bc57166bb2b4611d1f3c5ad780))
* **datatable:** let the row-number column be shown/hidden from the Columns panel ([16da629](https://github.com/EncryptionL/twico-ui/commit/16da629d9f533059e5d68688725880ba83c488c7))
* **datatable:** opt-in row virtualization, keyboard row reorder, ARIA menus ([029c1a7](https://github.com/EncryptionL/twico-ui/commit/029c1a717a631583a4486325aa43e95de823392b))
* **datatable:** pin columns from the Columns panel (reach scrolled-off columns) ([43401d0](https://github.com/EncryptionL/twico-ui/commit/43401d033eef5a302b5c84e84fd38b372f7c6fc9))
* **datatable:** row-number column ⋮ menu; fix collapsed-groups empty state ([74aa8d4](https://github.com/EncryptionL/twico-ui/commit/74aa8d4d2f3e9b49ca695bfb486681c2d1b24b83))
* **datatable:** variable-height row virtualization (measure-and-cache) ([7941766](https://github.com/EncryptionL/twico-ui/commit/79417668058989b6d55a2b38ab968d5e087d54cf))
* **docs:** add documentation website (Vite + React -> GitHub Pages) ([9502a6c](https://github.com/EncryptionL/twico-ui/commit/9502a6c37fc14d7c1c69e3be1c5f4f63eab885e8))
* **drawer:** logical side="start"/"end" that mirror under RTL ([44cb098](https://github.com/EncryptionL/twico-ui/commit/44cb098e4b476b1b320c92a6eee476a90ad32dc6))
* **feedback:** useToast hook + ToastProvider for imperative toasts ([b9066b3](https://github.com/EncryptionL/twico-ui/commit/b9066b3404251e55879b789772956dc160bab418))
* **inputs:** Field wrapper + label/hint/error/required across the input family + DatePicker i18n ([f9ef945](https://github.com/EncryptionL/twico-ui/commit/f9ef945575fbcf5c2ce4f4798db8575ec20eba90))
* **overlays:** smooth open/close + portal to <body> ([e5b63b1](https://github.com/EncryptionL/twico-ui/commit/e5b63b161914972ebccb3262ec5b8832b1cb32c2))
* **props:** standardize the prop vocabulary across components ([8290d7f](https://github.com/EncryptionL/twico-ui/commit/8290d7ff954c14b215afbd58aa1f73e982905ca7))
* RTL readiness via CSS logical properties (+ mirrored nav chevrons) ([68130d1](https://github.com/EncryptionL/twico-ui/commit/68130d155b1355c7a3d19d26c7ecd74c3ce707b7))
* **site:** add Theme builder to the navbar; hide search on the landing page ([39c80d8](https://github.com/EncryptionL/twico-ui/commit/39c80d830e204b7753d08746cac4d0e34e02d0ff))
* **site:** concise component taglines + a Hooks reference page ([1ffd302](https://github.com/EncryptionL/twico-ui/commit/1ffd302ad2e4e8189c9c8d179c7fab4ceaf8b287))
* **site:** copyable anchor/deep links on component headings ([8183f04](https://github.com/EncryptionL/twico-ui/commit/8183f04ec7db11f4fc1fe0ac2454d1297724bcae))
* **site:** full-text search (Cmd/Ctrl+K) ([390a17e](https://github.com/EncryptionL/twico-ui/commit/390a17edec6edc4cc6db3fe9fde5b933d2ca6e56))
* **site:** height-clamp long code snippets so "Expand code" is meaningful ([a4a9f9f](https://github.com/EncryptionL/twico-ui/commit/a4a9f9f368a421d50c5274d4f4417c64d8da455c))
* **site:** index prop names in search so e.g. 'fullWidth' finds Button ([fd2bdc0](https://github.com/EncryptionL/twico-ui/commit/fd2bdc0bfcb113423586886946d8dd2ce1c98b41))
* **site:** JS / TS toggle for code blocks ([f9a5a1f](https://github.com/EncryptionL/twico-ui/commit/f9a5a1f71802fc0f9449966244c79298a34de506))
* **site:** live Variations section on every component page ([832b05b](https://github.com/EncryptionL/twico-ui/commit/832b05bc4aaaded35c4cb176ce2371cc92b7e7bb))
* **site:** per-block JS/TS toggle + expand/collapse code blocks ([b483690](https://github.com/EncryptionL/twico-ui/commit/b4836903ba421a3ec7bf2a9ecea19d08d62333ca))
* **site:** refine the home page layout ([7c6e224](https://github.com/EncryptionL/twico-ui/commit/7c6e22411f32bf25ea03d911c7c4c2c0aabee1ec))
* **site:** search indexes live Variations examples ([522896c](https://github.com/EncryptionL/twico-ui/commit/522896cde71eed28366477de410c7ae0328617ac))
* **site:** smooth page transitions on navigation ([f5c7b0d](https://github.com/EncryptionL/twico-ui/commit/f5c7b0d4d17f7b8da82377e5b91c556fa0e1cb29))
* **site:** Theme Builder + Playground pages ([e811966](https://github.com/EncryptionL/twico-ui/commit/e811966cf222703456c229d881c6363d21b91ab3))
* **toast:** auto-dismiss via duration + ToastViewport limit ([d8d8c6e](https://github.com/EncryptionL/twico-ui/commit/d8d8c6e11b5d352f08e33e8f215ae11ffea5172e))
* **tokens:** density scale, exit-duration token, dark elevation; automate stylesheet + exports ([98119b8](https://github.com/EncryptionL/twico-ui/commit/98119b89341ee0ace51a578625d9fb5bc66d103a))


### BREAKING CHANGES

* IconButton `variant="danger"` is removed — use `tone="danger"`
(pair with `variant="solid"` for the old solid-red look).

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
* Table `data`/`key`/`header`/`render` -> `rows`/`field`/`headerName`/
`renderCell` and TableSort.key -> TableSort.field; Button `variant="danger"` ->
`tone="danger"`; Drawer `size` -> `width`/`height`; TreeView `data` -> `items` and
`onSelect(node)` -> `onSelect(id, node)` (onSelectedIdChange removed).

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
