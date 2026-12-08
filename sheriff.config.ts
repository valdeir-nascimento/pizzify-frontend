import { anyTag, noDependencies, sameTag, SheriffConfig } from '@softarc/sheriff-core';

export const config: SheriffConfig = {
    version: 1,
    enableBarrelLess: true,
    encapsulationPattern: 'internal',
    modules: {
        'src/app': {
            'core/<type>': ['area:core', 'core:<type>'],
            'shared/<type>': ['area:shared', 'shared:<type>'],
            layouts: 'area:layouts',
            'features/<feature>/domain': ['feature:<feature>', 'layer:domain'],
            'features/<feature>/application': ['feature:<feature>', 'layer:application'],
            'features/<feature>/infrastructure': ['feature:<feature>', 'layer:infrastructure'],
            'features/<feature>/presentation': ['feature:<feature>', 'layer:presentation'],
        },
    },
    depRules: {
        // Shell da aplicação (raiz) compõe tudo.
        root: anyTag,
        noTag: anyTag,

        // Transversais: core só depende de core; shared depende de shared + core.
        'area:core': ['area:core'],
        'core:*': ['area:core'],
        'area:shared': ['area:shared', 'area:core'],
        'shared:*': ['area:shared', 'area:core'],

        // Layouts: usam o UI kit, o core (leitura) e penduram apresentação das features.
        'area:layouts': [
            'area:layouts',
            'area:shared',
            'area:core',
            'layer:presentation',
            'feature:*',
        ],

        // Camadas por feature (dependências sempre apontando ao domínio).
        'layer:domain': noDependencies,
        'layer:application': [sameTag, 'layer:domain', 'core:result'],
        'layer:infrastructure': [
            sameTag,
            'layer:application',
            'layer:domain',
            'core:http',
            'core:result',
            'core:config',
        ],
        'layer:presentation': [
            sameTag,
            'layer:application',
            'layer:domain',
            'area:shared',
            'area:core',
        ],

        // Isolamento entre features: uma feature só depende de si mesma, do core e do shared.
        'feature:*': [sameTag, 'area:core', 'area:shared'],
    },
};
