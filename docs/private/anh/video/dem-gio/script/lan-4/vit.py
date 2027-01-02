"""Mạng DINOv2 ViT-S/14 (Meta, giấy phép Apache 2.0) viết gọn lại để đếm miếng giò trong một bát.

Cùng phép tính với bản gốc ở github.com/facebookresearch/dinov2 cho ảnh 196 × 196, nên không phải tải mã của họ.
`doi(...)` đổi trọng số train bằng mã gốc sang bản gọn này (nửa độ chính xác, đã tính sẵn bảng vị trí)."""
import math

import torch
import torch.nn.functional as F
from torch import nn

D = 384


class Khoi(nn.Module):
    def __init__(s):
        super().__init__()
        s.norm1, s.norm2 = nn.LayerNorm(D, eps=1e-6), nn.LayerNorm(D, eps=1e-6)
        s.attn = nn.ModuleDict(dict(qkv=nn.Linear(D, 3 * D), proj=nn.Linear(D, D)))
        s.mlp = nn.ModuleDict(dict(fc1=nn.Linear(D, 4 * D), fc2=nn.Linear(4 * D, D)))
        s.ls1, s.ls2 = nn.ParameterDict(dict(gamma=torch.ones(D))), nn.ParameterDict(dict(gamma=torch.ones(D)))

    def forward(s, x):
        b, n, _ = x.shape
        q, k, v = s.attn['qkv'](s.norm1(x)).reshape(b, n, 3, 6, D // 6).permute(2, 0, 3, 1, 4)
        x = x + s.ls1['gamma'] * s.attn['proj'](F.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(b, n, D))
        return x + s.ls2['gamma'] * s.mlp['fc2'](F.gelu(s.mlp['fc1'](s.norm2(x))))


class DemMieng(nn.Module):
    """Vào: ảnh bát 160 × 160 đã chuẩn hoá. Ra: điểm của 0, 1, 2 miếng."""

    def __init__(s):
        super().__init__()
        s.o = nn.Conv2d(3, D, 14, 14)
        s.chung = nn.Parameter(torch.zeros(1, 1, D))
        s.vi_tri = nn.Parameter(torch.zeros(1, 197, D))
        s.khoi = nn.ModuleList(Khoi() for _ in range(12))
        s.norm = nn.LayerNorm(D, eps=1e-6)
        s.dau = nn.Linear(2 * D, 3)

    def forward(s, x):
        x = s.o(F.interpolate(x, size=(196, 196), mode='bilinear', align_corners=False)).flatten(2).transpose(1, 2)
        x = torch.cat([s.chung.expand(len(x), -1, -1), x], 1) + s.vi_tri
        for k in s.khoi:
            x = k(x)
        x = s.norm(x)
        return s.dau(torch.cat([x[:, 0], x[:, 1:].mean(1)], 1))


def doi(goc):
    """Trọng số lưu từ mã gốc (`than.` là DINOv2, `dau.` là lớp cuối) -> trọng số của DemMieng."""
    t = {k[5:]: v.float() for k, v in goc.items() if k.startswith('than.')}
    p = t['pos_embed']
    m = int(math.sqrt(p.shape[1] - 1))
    o = F.interpolate(p[:, 1:].reshape(1, m, m, D).permute(0, 3, 1, 2), scale_factor=(14.1 / m, 14.1 / m), mode='bicubic')
    assert o.shape[-2:] == (14, 14)
    r = {'o.weight': t['patch_embed.proj.weight'], 'o.bias': t['patch_embed.proj.bias'], 'chung': t['cls_token'],
         'vi_tri': torch.cat([p[:, :1], o.permute(0, 2, 3, 1).reshape(1, 196, D)], 1)}
    r |= {k.replace('blocks.', 'khoi.', 1): v for k, v in t.items() if k.startswith('blocks.')}
    r |= {k: v for k, v in t.items() if k.startswith('norm.')}
    r |= {k: v.float() for k, v in goc.items() if k.startswith('dau.')}
    return {k: v.half() for k, v in r.items()}
